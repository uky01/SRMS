// 菜单路由：
// GET  /api/menu         列表 + 筛选（category / search / maxPrice / diet / sort / featured）
// GET  /api/menu/:id     单个菜品详情
import express from 'express';
import pool from '../config/db.js';

const router = express.Router();

const CATEGORIES = ['appetizer', 'main', 'side', 'dessert', 'drink', 'deal'];
const SORTS = {
    popular: 'popularity DESC',
    priceAsc: 'price ASC',
    priceDesc: 'price DESC',
    name: 'name ASC'
};

// ============ 菜单列表（支持筛选/搜索） ============
router.get('/', async (req, res) => {
    try {
        const { category, search, maxPrice, minPrice, diet, sort, featured } = req.query;

        const conditions = [];
        const params = [];

        // 只返回类别筛选（防御 SQL 注入：白名单校验）
        if (category && CATEGORIES.includes(category)) {
            conditions.push('category = ?');
            params.push(category);
        }

        // 关键词搜索（名称 / 描述）
        if (search && search.trim()) {
            conditions.push('(name LIKE ? OR description LIKE ?)');
            params.push(`%${search.trim()}%`, `%${search.trim()}%`);
        }

        // 价格区间
        if (maxPrice && !isNaN(parseFloat(maxPrice))) {
            conditions.push('price <= ?');
            params.push(parseFloat(maxPrice));
        }
        if (minPrice && !isNaN(parseFloat(minPrice))) {
            conditions.push('price >= ?');
            params.push(parseFloat(minPrice));
        }

        // 饮食限制（vegetarian / vegan 等，存 dietary 字段里）
        if (diet && diet.trim()) {
            conditions.push('dietary LIKE ?');
            params.push(`%${diet.trim().toLowerCase()}%`);
        }

        // 精选推荐
        if (featured === '1') {
            conditions.push('is_featured = 1');
        }

        const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
        const orderBy = SORTS[sort] || SORTS.popular;

        const [rows] = await pool.query(
            `SELECT id, name, category, description, ingredients, price, dietary,
                    image, is_featured, is_available, popularity
             FROM menu_items ${where} ORDER BY ${orderBy}`,
            params
        );

        res.json({ success: true, items: rows });
    } catch (error) {
        console.error('Menu list error:', error);
        res.status(500).json({ success: false, message: 'Failed to load menu' });
    }
});

// ============ 菜品分类列表 ============
router.get('/categories', async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT category, COUNT(*) AS count FROM menu_items
             WHERE is_available = 1 GROUP BY category`
        );
        res.json({ success: true, categories: rows });
    } catch (error) {
        console.error('Menu categories error:', error);
        res.status(500).json({ success: false, message: 'Failed to load categories' });
    }
});

// ============ 单个菜品 ============
router.get('/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (isNaN(id)) {
            return res.status(400).json({ success: false, message: 'Invalid item id' });
        }

        const [rows] = await pool.query(
            `SELECT id, name, category, description, ingredients, price, dietary,
                    image, is_featured, is_available, popularity
             FROM menu_items WHERE id = ?`,
            [id]
        );
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Menu item not found' });
        }

        res.json({ success: true, item: rows[0] });
    } catch (error) {
        console.error('Menu detail error:', error);
        res.status(500).json({ success: false, message: 'Failed to load menu item' });
    }
});

export default router;