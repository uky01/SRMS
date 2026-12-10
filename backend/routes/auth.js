// 认证路由：顾客注册/登录/登出/会话 + 管理员登录/登出/会话
import express from 'express';
import pool from '../config/db.js';
import { hashPassword, verifyPassword } from '../utils/hash.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// ---------- 简单数据验证 ----------
function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ============ 顾客注册 ============
router.post('/signup', async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;

        // 必填字段验证
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Name, email and password are required'
            });
        }
        if (!validEmail(email)) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email address'
            });
        }
        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters'
            });
        }

        // 检查 email / 用户名是否已存在
        const [existing] = await pool.query(
            'SELECT id FROM users WHERE email = ? OR name = ?',
            [email, name]
        );
        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Email or username is already registered'
            });
        }

        // 创建顾客账号（密码存 scrypt 哈希，绝不存明文）
        const [result] = await pool.query(
            `INSERT INTO users (name, email, phone, password_hash, role)
             VALUES (?, ?, ?, ?, 'customer')`,
            [name, email, phone || '', hashPassword(password)]
        );

        // 注册后直接登录（写入 session）
        req.session.user = {
            userId: result.insertId,
            username: name,
            role: 'customer'
        };

        res.status(201).json({
            success: true,
            message: 'Account created successfully',
            user: req.session.user
        });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ success: false, message: 'Signup failed' });
    }
});

// ============ 顾客登录 ============
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: 'Username and password are required'
            });
        }

        // 支持用户名或 email 登录
        const [rows] = await pool.query(
            'SELECT id, name, email, password_hash, role FROM users WHERE name = ? OR email = ?',
            [username, username]
        );
        if (rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid username or password'
            });
        }

        const user = rows[0];
        if (!verifyPassword(password, user.password_hash)) {
            return res.status(401).json({
                success: false,
                message: 'Invalid username or password'
            });
        }

        req.session.user = {
            userId: user.id,
            username: user.name,
            role: user.role
        };

        res.json({
            success: true,
            message: 'Login successful',
            user: req.session.user
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Login failed' });
    }
});

// ============ 检查会话（顾客/管理员通用） ============
router.get('/session', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ success: false, message: 'Not logged in' });
    }
    res.json({ success: true, user: req.session.user });
});

// ============ 登出 ============
router.post('/logout', (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({ success: false, message: 'Logout failed' });
        }
        res.clearCookie('uid');
        res.json({ success: true, message: 'Logout successful' });
    });
});

// ============ 管理员登录 ============
// 支持 /api/auth/admin/login 和 /api/auth/login 两个路径
const adminLoginHandler = async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: 'Username and password are required'
            });
        }

        const [rows] = await pool.query(
            'SELECT id, name, password_hash, role FROM users WHERE name = ?',
            [username]
        );
        if (rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid username or password'
            });
        }

        const user = rows[0];
        if (user.role !== 'admin' || !verifyPassword(password, user.password_hash)) {
            return res.status(401).json({
                success: false,
                message: 'Invalid username or password'
            });
        }

        req.session.user = {
            userId: user.id,
            username: user.name,
            role: 'admin'
        };

        res.json({
            success: true,
            message: 'Login successful',
            user: req.session.user
        });
    } catch (error) {
        console.error('Admin login error:', error);
        res.status(500).json({ success: false, message: 'Login failed' });
    }
};

router.post('/admin/login', adminLoginHandler);
// Note: /login is used for customer login (defined above), admin uses /admin/login

// ============ 管理员会话检查（供 ProtectedRoute 使用） ============
const adminSessionHandler = (req, res) => {
    res.json({ success: true, user: req.session.user });
};

router.get('/admin/session', requireAdmin, adminSessionHandler);
// Note: /session returns current user (customer or admin), no requireAdmin needed

// ============ 管理员登出 ============
const adminLogoutHandler = (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({ success: false, message: 'Logout failed' });
        }
        res.clearCookie('uid');
        res.json({ success: true, message: 'Logout successful' });
    });
};

router.post('/admin/logout', adminLogoutHandler);
// Note: /logout works for both customer and admin (destroys session)

export default router;