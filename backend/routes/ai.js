// AI 路由（内置规则引擎，不需要外部 API key）：
// GET  /api/ai/recommendations  个性化推荐：
//                                - 登录顾客：基于历史订单的类别偏好 + 热门菜品
//                                - 未登录：全站热门 + 精选
// POST /api/ai/chat             FAQ 聊天机器人：回答当日特惠、饮食信息、营业时间等常见问题
import express from 'express';
import pool from '../config/db.js';

const router = express.Router();

// ============ 个性化推荐 ============
router.get('/recommendations', async (req, res) => {
    try {
        const userId = req.session.user?.userId;

        // 1. 全站热门菜品
        const [popular] = await pool.query(
            `SELECT id, name, category, price, image, description
             FROM menu_items WHERE is_available = 1
             ORDER BY popularity DESC LIMIT 4`
        );

        // 2. 精选套餐
        const [featured] = await pool.query(
            `SELECT id, name, category, price, image, description
             FROM menu_items WHERE is_available = 1 AND is_featured = 1 LIMIT 3`
        );

        // 3. 登录顾客的个性化推荐（基于历史订单点过的类别，推荐该类别的热门菜）
        let personal = [];
        if (userId) {
            const [favRows] = await pool.query(
                `SELECT m.category, COUNT(*) AS times
                 FROM order_items oi
                 JOIN menu_items m ON m.id = oi.menu_id
                 JOIN orders o ON o.id = oi.order_id
                 WHERE o.user_id = ? AND o.status <> 'cancelled'
                 GROUP BY m.category ORDER BY times DESC LIMIT 2`,
                [userId]
            );
            if (favRows.length > 0) {
                const cats = favRows.map(r => `'${r.category}'`).join(',');
                const [personalRows] = await pool.query(
                    `SELECT id, name, category, price, image, description
                     FROM menu_items
                     WHERE is_available = 1 AND category IN (${cats})
                     ORDER BY popularity DESC LIMIT 3`
                );
                personal = personalRows;
            }
        }

        // 4. 经济实惠选择（价格 <= 3）
        const [budget] = await pool.query(
            `SELECT id, name, category, price, image, description
             FROM menu_items WHERE is_available = 1 AND price <= 3.00
             ORDER BY popularity DESC LIMIT 3`
        );

        res.json({
            success: true,
            popular,
            featured,
            personal,
            budget,
            reason: personal.length > 0
                ? 'Based on your order history'
                : 'Popular right now'
        });
    } catch (error) {
        console.error('Recommendations error:', error);
        res.status(500).json({ success: false, message: 'Failed to load recommendations' });
    }
});

// ============ FAQ 聊天机器人 ============
// 规则匹配：把用户消息与关键词规则比对，答案中的菜品信息实时从数据库读取
router.post('/chat', async (req, res) => {
    try {
        const message = (req.body.message || '').toLowerCase().trim();

        if (!message) {
            return res.status(400).json({ success: false, message: 'Please enter a message' });
        }

        //  Helper: 取最便宜的 N 个某类别菜品
        async function cheapest(category, limit = 3) {
            const [rows] = await pool.query(
                `SELECT name, price FROM menu_items
                 WHERE is_available = 1 AND category = ? ORDER BY price ASC LIMIT ?`,
                [category, limit]
            );
            return rows.map(r => `${r.name} ($${Number(r.price).toFixed(2)})`).join(', ');
        }

        let reply;

        if (/hi|hello|hey|good (morning|afternoon|evening)/.test(message)) {
            reply = "Hi there! 👋 Welcome to Jollibee Smart Restaurant. Ask me about today's deals, vegetarian options, delivery hours, or what's popular!";
        }
        else if (/deal|promo|discount|coupon|cheap|save|offer/.test(message)) {
            const deals = await cheapest('deal', 3);
            reply = `Today's best deals: ${deals}. You can also check the "Deals" category on our menu page! 🍗`;
        }
        else if (/vegetarian|vegan|meatless|plant/.test(message)) {
            const veg = await cheapest('side', 3);
            reply = `We have vegetarian-friendly options like ${veg}, plus several sides and drinks marked vegetarian/vegan. Use the "Vegetarian" filter on the menu page to see all of them! 🥗`;
        }
        else if (/gluten|allerg|nut|dairy/.test(message)) {
            reply = "For allergy information, please check the ingredients list on each menu item's detail page. If you have a severe allergy, please talk to our staff in-store — cross-contamination is possible in our kitchens.";
        }
        else if (/spicy/.test(message)) {
            reply = "Our Chickenjoy is seasoned but not spicy-hot. If you love heat, try our Chicken Tenders with a spicy dipping sauce! 🌶️";
        }
        else if (/popular|best|recommend|suggest|what.*eat/.test(message)) {
            const [rows] = await pool.query(
                `SELECT name FROM menu_items WHERE is_available = 1 ORDER BY popularity DESC LIMIT 3`
            );
            const names = rows.map(r => r.name).join(', ');
            reply = `Our most popular items right now: ${names}. Want a personalized suggestion? Log in and I'll recommend based on your order history!`;
        }
        else if (/spaghetti|pasta/.test(message)) {
            const [rows] = await pool.query(
                `SELECT name, price FROM menu_items WHERE is_available = 1 AND name LIKE '%Spaghetti%' ORDER BY price ASC`
            );
            const list = rows.map(r => `${r.name} ($${Number(r.price).toFixed(2)})`).join(', ');
            reply = list ? `We have: ${list}. Sweet-style Filipino spaghetti is a Jollibee classic! 🍝` : "Sorry, spaghetti is not available right now.";
        }
        else if (/chicken|chickenjoy/.test(message)) {
            const [rows] = await pool.query(
                `SELECT name, price FROM menu_items WHERE is_available = 1 AND name LIKE '%Chicken%' ORDER BY popularity DESC LIMIT 3`
            );
            const list = rows.map(r => `${r.name} ($${Number(r.price).toFixed(2)})`).join(', ');
            reply = list ? `Our chicken favorites: ${list} 🍗` : "Sorry, chicken items are not available right now.";
        }
        else if (/hour|open|close|time.*open|when/.test(message)) {
            reply = "We're open daily from 10:00 AM to 9:30 PM. Reservations can be made for any slot in that window — just head to the Reserve page!";
        }
        else if (/deliver|shipping|delivery/.test(message)) {
            reply = "We offer delivery to selected areas! At checkout, choose 'Delivery', pick your store, and enter your address. (Note: delivery is simulated in this project.) 🛵";
        }
        else if (/pickup|takeout|take out|carryout/.test(message)) {
            reply = "Choose 'Pickup' at checkout and select your nearest store. Your order will be marked 'ready' when it's waiting for you!";
        }
        else if (/pay|payment|credit card/.test(message)) {
            reply = "Payment is simulated in this demo project — no real charge is made when you place an order. 💳";
        }
        else if (/reserve|reservation|book|table|party|birthday|corporate/.test(message)) {
            reply = "You can book a table on our Reserve page! Choose date, time and party size — regular dining, birthday parties, or corporate events. Tables are first-come, first-served, so book early for weekends!";
        }
        else if (/thank/.test(message)) {
            reply = "You're welcome! Jollibee — loves even more! ❤️🐝";
        }
        else {
            reply = "I can help with today's deals, vegetarian options, popular items, opening hours, delivery, payments and reservations. What would you like to know?";
        }

        res.json({ success: true, reply });
    } catch (error) {
        console.error('AI chat error:', error);
        res.status(500).json({ success: false, message: 'Chat service is unavailable' });
    }
});

export default router;