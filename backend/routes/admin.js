// 管理员仪表盘 API 路由
import express from 'express';
import pool from '../config/db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// 所有路由都需要管理员权限
router.use(requireAdmin);

// ============ 统计卡片 ============
router.get('/stats', async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT stat_key, stat_value, change_value, change_positive, description, icon
             FROM admin_stats
             ORDER BY FIELD(stat_key, 'today_orders', 'today_revenue', 'new_members', 'coupon_redemptions')`
        );
        res.json({ success: true, stats: rows });
    } catch (error) {
        console.error('Get admin stats error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch stats' });
    }
});

// ============ 周订单趋势 ============
router.get('/weekly-orders', async (req, res) => {
    try {
        // 获取最新一周的数据
        const [rows] = await pool.query(
            `SELECT day_label, order_count
             FROM weekly_orders
             WHERE week_start = (SELECT MAX(week_start) FROM weekly_orders)
             ORDER BY FIELD(day_label, '周五', '周六', '周日', '周一', '周二', '周三', '今天')`
        );
        res.json({ success: true, weeklyOrders: rows });
    } catch (error) {
        console.error('Get weekly orders error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch weekly orders' });
    }
});

// ============ 待办事项 ============
router.get('/pending-tasks', async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT icon, color, background, title
             FROM pending_tasks
             ORDER BY sort_order`
        );
        res.json({ success: true, tasks: rows });
    } catch (error) {
        console.error('Get pending tasks error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch pending tasks' });
    }
});

// ============ 最近订单 ============
router.get('/recent-orders', async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT
                CONCAT('#', LPAD(id, 5, '0')) AS order_id,
                store,
                total AS amount,
                CASE
                    WHEN status = 'completed' THEN 'Completed'
                    WHEN status = 'preparing' THEN 'Processing'
                    WHEN status = 'pending' THEN 'Pending'
                    WHEN status = 'cancelled' THEN 'Cancelled'
                    ELSE status
                END AS status,
                CASE
                    WHEN status = 'completed' THEN 'complete'
                    WHEN status = 'preparing' THEN 'processing'
                    WHEN status = 'pending' THEN 'pending'
                    WHEN status = 'cancelled' THEN 'cancelled'
                    ELSE 'pending'
                END AS status_type,
                DATE_FORMAT(created_at, '%H:%i') AS time_str
             FROM orders
             ORDER BY created_at DESC
             LIMIT 10`
        );
        res.json({ success: true, orders: rows });
    } catch (error) {
        console.error('Get recent orders error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch recent orders' });
    }
});

// ============ 热销菜单 ============
router.get('/hot-menus', async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT menu_name, sales_count
             FROM admin_hot_menus
             ORDER BY sort_order`
        );
        res.json({ success: true, hotMenus: rows });
    } catch (error) {
        console.error('Get hot menus error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch hot menus' });
    }
});

// ============ 仪表盘汇总数据（一次性获取所有） ============
router.get('/dashboard', async (req, res) => {
    try {
        const [stats, weeklyOrders, tasks, recentOrders, hotMenus] = await Promise.all([
            pool.query(`SELECT stat_key, stat_value, change_value, change_positive, description, icon FROM admin_stats ORDER BY FIELD(stat_key, 'today_orders', 'today_revenue', 'new_members', 'coupon_redemptions')`),
            pool.query(`SELECT day_label, order_count FROM weekly_orders WHERE week_start = (SELECT MAX(week_start) FROM weekly_orders) ORDER BY FIELD(day_label, '周五', '周六', '周日', '周一', '周二', '周三', '今天')`),
            pool.query(`SELECT icon, color, background, title FROM pending_tasks ORDER BY sort_order`),
            pool.query(`SELECT
                CONCAT('#', LPAD(id, 5, '0')) AS order_id,
                store,
                total AS amount,
                CASE
                    WHEN status = 'completed' THEN 'Completed'
                    WHEN status = 'preparing' THEN 'Processing'
                    WHEN status = 'pending' THEN 'Pending'
                    WHEN status = 'cancelled' THEN 'Cancelled'
                    ELSE status
                END AS status,
                CASE
                    WHEN status = 'completed' THEN 'complete'
                    WHEN status = 'preparing' THEN 'processing'
                    WHEN status = 'pending' THEN 'pending'
                    WHEN status = 'cancelled' THEN 'cancelled'
                    ELSE 'pending'
                END AS status_type,
                DATE_FORMAT(created_at, '%H:%i') AS time_str
             FROM orders
             ORDER BY created_at DESC
             LIMIT 10`),
            pool.query(`SELECT menu_name, sales_count FROM admin_hot_menus ORDER BY sort_order`),
        ]);

        res.json({
            success: true,
            data: {
                stats: stats[0],
                weeklyOrders: weeklyOrders[0],
                pendingTasks: tasks[0],
                recentOrders: recentOrders[0],
                hotMenus: hotMenus[0],
            }
        });
    } catch (error) {
        console.error('Get dashboard data error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch dashboard data' });
    }
});

export default router;