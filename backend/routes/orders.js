// 订单路由（顾客侧）：
// POST /api/orders          从购物车创建订单（事务：写 orders + order_items，服务端重新计算价格）
// GET  /api/orders          我的订单列表
// GET  /api/orders/:id      订单详情（含明细，只能看自己的）
// POST /api/orders/:id/cancel  取消订单（仅 pending 状态可取消）
import express from 'express';
import pool from '../config/db.js';
import { requireCustomer } from '../middleware/auth.js';

const router = express.Router();

// ============ 创建订单 ============
router.post('/', requireCustomer, async (req, res) => {
    const conn = await pool.getConnection();
    try {
        const { items, orderType, store, address, note } = req.body;
        const userId = req.session.user.userId;

        // ---- 数据验证 ----
        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ success: false, message: 'Your cart is empty' });
        }
        if (!['delivery', 'pickup'].includes(orderType)) {
            return res.status(400).json({ success: false, message: 'Please choose delivery or pickup' });
        }
        if (orderType === 'delivery' && (!store || !address)) {
            return res.status(400).json({ success: false, message: 'Delivery requires a store and address' });
        }
        for (const it of items) {
            const qty = parseInt(it.qty, 10);
            if (!it.menuId || isNaN(qty) || qty < 1 || qty > 99) {
                return res.status(400).json({ success: false, message: 'Invalid quantity in cart' });
            }
        }

        await conn.beginTransaction();

        // 服务端根据数据库价格重新计算总额 —— 不信任前端传来的价格
        const menuIds = items.map(it => parseInt(it.menuId, 10));
        const [menuRows] = await conn.query(
            `SELECT id, name, price, is_available FROM menu_items WHERE id IN (?) FOR UPDATE`,
            [menuIds]
        );
        const menuMap = new Map(menuRows.map(m => [m.id, m]));

        let total = 0;
        const orderItems = [];
        for (const it of items) {
            const menu = menuMap.get(parseInt(it.menuId, 10));
            if (!menu) {
                await conn.rollback();
                return res.status(400).json({ success: false, message: `Menu item ${it.menuId} no longer exists` });
            }
            if (!menu.is_available) {
                await conn.rollback();
                return res.status(400).json({ success: false, message: `${menu.name} is currently unavailable` });
            }
            const qty = parseInt(it.qty, 10);
            total += Number(menu.price) * qty;
            orderItems.push([menu.id, menu.name, qty, menu.price]);
        }
        total = Math.round(total * 100) / 100;

        // 写订单主表
        const [orderResult] = await conn.query(
            `INSERT INTO orders (user_id, order_type, status, total, store, address, note)
             VALUES (?, ?, 'pending', ?, ?, ?, ?)`,
            [userId, orderType, total, store || '', orderType === 'delivery' ? address : '', note || '']
        );
        const orderId = orderResult.insertId;

        // 写订单明细
        await conn.query(
            `INSERT INTO order_items (order_id, menu_id, name, qty, unit_price) VALUES ?`,
            [orderItems.map(([menuId, name, qty, price]) => [orderId, menuId, name, qty, price])]
        );

        await conn.commit();

        res.status(201).json({
            success: true,
            message: 'Order placed successfully',
            order: {
                id: orderId,
                orderType,
                status: 'pending',
                total,
                store: store || '',
                address: orderType === 'delivery' ? address : ''
            }
        });
    } catch (error) {
        await conn.rollback();
        console.error('Create order error:', error);
        res.status(500).json({ success: false, message: 'Failed to place order' });
    } finally {
        conn.release();
    }
});

// ============ 我的订单列表 ============
router.get('/', requireCustomer, async (req, res) => {
    try {
        const userId = req.session.user.userId;
        const [rows] = await pool.query(
            `SELECT id, order_type, status, total, store, address, note, created_at
             FROM orders WHERE user_id = ? ORDER BY created_at DESC`,
            [userId]
        );
        res.json({ success: true, orders: rows });
    } catch (error) {
        console.error('Order list error:', error);
        res.status(500).json({ success: false, message: 'Failed to load orders' });
    }
});

// ============ 订单详情 ============
router.get('/:id', requireCustomer, async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        const userId = req.session.user.userId;
        if (isNaN(id)) {
            return res.status(400).json({ success: false, message: 'Invalid order id' });
        }

        const [orders] = await pool.query(
            `SELECT id, order_type, status, total, store, address, note, created_at
             FROM orders WHERE id = ? AND user_id = ?`,
            [id, userId]
        );
        if (orders.length === 0) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        const [items] = await pool.query(
            `SELECT name, qty, unit_price FROM order_items WHERE order_id = ?`,
            [id]
        );

        res.json({ success: true, order: orders[0], items });
    } catch (error) {
        console.error('Order detail error:', error);
        res.status(500).json({ success: false, message: 'Failed to load order' });
    }
});

// ============ 取消订单 ============
router.post('/:id/cancel', requireCustomer, async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        const userId = req.session.user.userId;
        if (isNaN(id)) {
            return res.status(400).json({ success: false, message: 'Invalid order id' });
        }

        const [result] = await pool.query(
            `UPDATE orders SET status = 'cancelled'
             WHERE id = ? AND user_id = ? AND status = 'pending'`,
            [id, userId]
        );
        if (result.affectedRows === 0) {
            return res.status(400).json({
                success: false,
                message: 'Only pending orders can be cancelled'
            });
        }

        res.json({ success: true, message: 'Order cancelled' });
    } catch (error) {
        console.error('Cancel order error:', error);
        res.status(500).json({ success: false, message: 'Failed to cancel order' });
    }
});

export default router;