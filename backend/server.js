import express from 'express';
import session from 'express-session';
import process from 'node:process';
import cors from 'cors';

import pool, { sessionStore } from './config/db.js';
import { initDb } from './config/initDb.js';

import authRoutes from './routes/auth.js';
import menuRoutes from './routes/menu.js';
import orderRoutes from './routes/orders.js';
import reservationRoutes from './routes/reservations.js';
import aiRoutes from './routes/ai.js';
import adminRoutes from './routes/admin.js';

const app = express();
const PORT = process.env.PORT || 8000;

// CORS - allow both 5173 and 5174 (Vite default ports)
const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',
    process.env.FRONTEND_URL
].filter(Boolean);

console.log('[CORS] Allowed origins:', allowedOrigins);

// Use cors package with origin function to properly reflect the request origin
app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, origin || true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

// JSON 请求解析
app.use(express.json());

// Session 配置
app.use(session({
    key: 'uid',
    secret: process.env.SESSION_SECRET || 'jollibee-development-secret',
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 // 1 小时
    }
}));

// 测试服务器
app.get('/', (req, res) => {
    res.send('hello express');
});

// ---------- API 路由 ----------
// 管理员仪表盘
app.use('/api/admin', adminRoutes);

// 菜单：GET /api/menu, /api/menu/categories, /api/menu/:id
app.use('/api/menu', menuRoutes);

// 订单：POST/GET /api/orders ...（需要顾客登录）
app.use('/api/orders', orderRoutes);

// 预订：GET/POST /api/reservations ...（需要顾客登录）
app.use('/api/reservations', reservationRoutes);

// AI：GET /api/ai/recommendations, POST /api/ai/chat
app.use('/api/ai', aiRoutes);

// 认证：/api/auth/signup /api/auth/login /api/auth/session /api/auth/logout
//       /api/auth/admin/login /api/auth/admin/session /api/auth/admin/logout
app.use('/api/auth', authRoutes);

// 统一 404 处理
app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Endpoint not found' });
});

// ---------- 启动 ----------
async function start() {
    try {
        // 启动时自动建表 / 迁移 / 注入种子数据（幂等）
        await initDb();
        console.log('[initDb] Database ready');
    } catch (error) {
        console.error('[initDb] Database initialization failed:', error.message);
        console.error('Please check the DB settings in backend/.env');
    }

    app.listen(PORT, () => {
        console.log(`Express server is running on port ${PORT}!`);
    });
}

start();