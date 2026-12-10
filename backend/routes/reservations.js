// 预订路由（顾客侧）：
// GET  /api/reservations/availability   查询某日期/时段的可用桌数
// POST /api/reservations                创建预订（普通餐位 / 生日会 / 企业聚会）
// GET  /api/reservations                我的预订列表
// POST /api/reservations/:id/cancel     取消预订
//
// 预订验证：
//  - 日期不能是过去，时间必须在营业时间（10:00 - 21:30，每半小时一档）
//  - 同一张桌子同一时段不能重复预订
//  - 同一时段预订总数不能超过餐厅桌数（餐厅满员时拒绝）
import express from 'express';
import pool from '../config/db.js';
import { requireCustomer } from '../middleware/auth.js';
import { TOTAL_TABLES } from '../config/initDb.js';

const router = express.Router();

const OPEN_TIME = 10 * 60;        // 10:00 in minutes
const CLOSE_TIME = 21 * 60 + 30;  // 21:30 in minutes
const TIME_STEP = 30;             // 每半小时一档
const TYPES = ['regular', 'birthday', 'corporate'];

function isValidDate(dateStr) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
    const d = new Date(dateStr + 'T00:00:00');
    return !isNaN(d.getTime());
}

function isValidTime(timeStr) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(timeStr);
    if (!m) return false;
    const h = parseInt(m[1], 10);
    const min = parseInt(m[2], 10);
    if (min % TIME_STEP !== 0) return false;
    const total = h * 60 + min;
    return total >= OPEN_TIME && total <= CLOSE_TIME;
}

function isPastDate(dateStr) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return dateStr < `${yyyy}-${mm}-${dd}`;
}

// ============ 可用桌数查询 ============
router.get('/availability', async (req, res) => {
    try {
        const { date, time } = req.query;

        if (!isValidDate(date || '') || !isValidTime(time || '')) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid date (YYYY-MM-DD) and time (on the half hour, 10:00-21:30)'
            });
        }

        // 统计该时段已确认的预订数
        const [rows] = await pool.query(
            `SELECT COUNT(*) AS booked FROM reservations
             WHERE res_date = ? AND res_time = ? AND status <> 'cancelled'`,
            [date, time]
        );
        const booked = rows[0].booked;

        res.json({
            success: true,
            totalTables: TOTAL_TABLES,
            booked,
            available: Math.max(0, TOTAL_TABLES - booked)
        });
    } catch (error) {
        console.error('Availability error:', error);
        res.status(500).json({ success: false, message: 'Failed to check availability' });
    }
});

// ============ 创建预订 ============
router.post('/', requireCustomer, async (req, res) => {
    const conn = await pool.getConnection();
    try {
        const userId = req.session.user.userId;
        let { date, time, partySize, type, notes, tableNo } = req.body;

        // ---- 数据验证 ----
        if (!isValidDate(date || '')) {
            return res.status(400).json({ success: false, message: 'Please choose a valid reservation date' });
        }
        if (isPastDate(date)) {
            return res.status(400).json({ success: false, message: 'Reservation date cannot be in the past' });
        }
        if (!isValidTime(time || '')) {
            return res.status(400).json({ success: false, message: 'Reservation time must be between 10:00 and 21:30 (on the half hour)' });
        }
        const size = parseInt(partySize, 10);
        if (isNaN(size) || size < 1 || size > 20) {
            return res.status(400).json({ success: false, message: 'Party size must be between 1 and 20' });
        }
        if (!TYPES.includes(type || 'regular')) {
            return res.status(400).json({ success: false, message: 'Invalid reservation type' });
        }
        type = type || 'regular';
        if ((type === 'birthday' || type === 'corporate') && size < 5) {
            return res.status(400).json({
                success: false,
                message: 'Birthday and corporate events require at least 5 guests'
            });
        }
        if (notes && notes.length > 500) {
            return res.status(400).json({ success: false, message: 'Notes are too long' });
        }

        await conn.beginTransaction();

        // ---- 餐厅满员验证：锁行统计该时段预订数 ----
        const [countRows] = await conn.query(
            `SELECT COUNT(*) AS booked FROM reservations
             WHERE res_date = ? AND res_time = ? AND status <> 'cancelled' FOR UPDATE`,
            [date, time]
        );
        const booked = countRows[0].booked;
        if (booked >= TOTAL_TABLES) {
            await conn.rollback();
            return res.status(409).json({
                success: false,
                message: 'Sorry, the restaurant is fully booked for this time slot. Please choose another time.'
            });
        }

        // ---- 分配桌号：玩家自选或自动分配最小空闲桌 ----
        let table = tableNo ? parseInt(tableNo, 10) : null;
        if (table !== null && (isNaN(table) || table < 1 || table > TOTAL_TABLES)) {
            await conn.rollback();
            return res.status(400).json({ success: false, message: `Table number must be between 1 and ${TOTAL_TABLES}` });
        }

        if (table !== null) {
            // 检查玩家选的桌子该时段是否已被预订
            const [tableRows] = await conn.query(
                `SELECT COUNT(*) AS n FROM reservations
                 WHERE res_date = ? AND res_time = ? AND table_no = ? AND status <> 'cancelled'`,
                [date, time, table]
            );
            if (tableRows[0].n > 0) {
                await conn.rollback();
                return res.status(409).json({
                    success: false,
                    message: `Table ${table} is already booked for this time. Please pick another table.`
                });
            }
        } else {
            // 自动分配：找到该时段没有被占用的最小桌号
            const [taken] = await conn.query(
                `SELECT DISTINCT table_no FROM reservations
                 WHERE res_date = ? AND res_time = ? AND status <> 'cancelled'`,
                [date, time]
            );
            const takenSet = new Set(taken.map(r => r.table_no));
            table = null;
            for (let t = 1; t <= TOTAL_TABLES; t++) {
                if (!takenSet.has(t)) { table = t; break; }
            }
            if (table === null) {
                await conn.rollback();
                return res.status(409).json({
                    success: false,
                    message: 'Sorry, the restaurant is fully booked for this time slot.'
                });
            }
        }

        const [result] = await conn.query(
            `INSERT INTO reservations (user_id, table_no, res_date, res_time, party_size, type, notes, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, 'confirmed')`,
            [userId, table, date, time, size, type, notes || '']
        );

        await conn.commit();

        // 模拟确认通知（实际项目会发邮件/短信）
        res.status(201).json({
            success: true,
            message: `Reservation confirmed! Table ${table} on ${date} at ${time}. A confirmation has been sent.`,
            reservation: {
                id: result.insertId,
                tableNo: table,
                date,
                time,
                partySize: size,
                type,
                status: 'confirmed'
            }
        });
    } catch (error) {
        await conn.rollback();
        console.error('Create reservation error:', error);
        res.status(500).json({ success: false, message: 'Failed to create reservation' });
    } finally {
        conn.release();
    }
});

// ============ 我的预订列表 ============
router.get('/', requireCustomer, async (req, res) => {
    try {
        const userId = req.session.user.userId;
        const [rows] = await pool.query(
            `SELECT id, table_no, res_date, res_time, party_size, type, notes, status, created_at
             FROM reservations WHERE user_id = ? ORDER BY res_date DESC, res_time DESC`,
            [userId]
        );
        res.json({ success: true, reservations: rows });
    } catch (error) {
        console.error('Reservation list error:', error);
        res.status(500).json({ success: false, message: 'Failed to load reservations' });
    }
});

// ============ 取消预订 ============
router.post('/:id/cancel', requireCustomer, async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        const userId = req.session.user.userId;
        if (isNaN(id)) {
            return res.status(400).json({ success: false, message: 'Invalid reservation id' });
        }

        const [result] = await pool.query(
            `UPDATE reservations SET status = 'cancelled'
             WHERE id = ? AND user_id = ? AND status <> 'cancelled'`,
            [id, userId]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Reservation not found or already cancelled'
            });
        }

        res.json({ success: true, message: 'Reservation cancelled' });
    } catch (error) {
        console.error('Cancel reservation error:', error);
        res.status(500).json({ success: false, message: 'Failed to cancel reservation' });
    }
});

export default router;