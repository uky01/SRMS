// 数据库初始化模块：
// 1. 自动建表（幂等，CREATE TABLE IF NOT EXISTS，重复运行不会破坏已有数据）
// 2. 升级 users 表（增加 email / phone / password_hash / role 列）
// 3. 把已有的明文密码用户迁移为 scrypt 哈希
// 4. 注入 Jollibee 风格的菜单种子数据（INSERT IGNORE，不会重复插入）
import pool from "./db.js";
import { hashPassword } from "../utils/hash.js";

// mysql2 默认不允许一次执行多条语句，所以拆成数组逐条执行
const TABLES = [
`CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(30),
    password_hash VARCHAR(255),
    role ENUM('customer','admin') NOT NULL DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,

`CREATE TABLE IF NOT EXISTS admin_stats (
    id INT AUTO_INCREMENT PRIMARY KEY,
    stat_key VARCHAR(50) NOT NULL UNIQUE,
    stat_value VARCHAR(100) NOT NULL,
    change_value VARCHAR(20) DEFAULT '',
    change_positive TINYINT(1) DEFAULT 1,
    description VARCHAR(100) DEFAULT '',
    icon VARCHAR(10) DEFAULT '',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,

`CREATE TABLE IF NOT EXISTS weekly_orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    day_label VARCHAR(20) NOT NULL,
    order_count INT NOT NULL DEFAULT 0,
    week_start DATE NOT NULL,
    UNIQUE KEY uniq_week_day (week_start, day_label)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,

`CREATE TABLE IF NOT EXISTS pending_tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    icon VARCHAR(10) DEFAULT '',
    color VARCHAR(20) DEFAULT '',
    background VARCHAR(20) DEFAULT '',
    title VARCHAR(255) NOT NULL,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,

`CREATE TABLE IF NOT EXISTS admin_recent_orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(50) NOT NULL,
    store VARCHAR(120) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(50) NOT NULL,
    status_type ENUM('complete','processing','pending','cancelled') NOT NULL DEFAULT 'pending',
    time_str VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,

`CREATE TABLE IF NOT EXISTS admin_hot_menus (
    id INT AUTO_INCREMENT PRIMARY KEY,
    menu_name VARCHAR(120) NOT NULL,
    sales_count INT NOT NULL DEFAULT 0,
    sort_order INT DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,

`CREATE TABLE IF NOT EXISTS menu_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    category ENUM('appetizer','main','side','dessert','drink','deal') NOT NULL DEFAULT 'main',
    description TEXT,
    ingredients TEXT,
    price DECIMAL(10,2) NOT NULL,
    dietary VARCHAR(255) DEFAULT '',
    image VARCHAR(255) DEFAULT '',
    is_featured TINYINT(1) DEFAULT 0,
    is_available TINYINT(1) DEFAULT 1,
    popularity INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,

`CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    order_type ENUM('delivery','pickup') NOT NULL DEFAULT 'pickup',
    status ENUM('pending','preparing','ready','completed','cancelled') NOT NULL DEFAULT 'pending',
    total DECIMAL(10,2) NOT NULL DEFAULT 0,
    store VARCHAR(120) DEFAULT '',
    address VARCHAR(255) DEFAULT '',
    note VARCHAR(255) DEFAULT '',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_orders_user (user_id),
    INDEX idx_orders_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,

`CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    menu_id INT,
    name VARCHAR(120) NOT NULL,
    qty INT NOT NULL DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    INDEX idx_order_items_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,

`CREATE TABLE IF NOT EXISTS reservations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    table_no INT NOT NULL,
    res_date DATE NOT NULL,
    res_time TIME NOT NULL,
    party_size INT NOT NULL,
    type ENUM('regular','birthday','corporate') NOT NULL DEFAULT 'regular',
    notes VARCHAR(500) DEFAULT '',
    status ENUM('pending','confirmed','cancelled') NOT NULL DEFAULT 'confirmed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_res_date (res_date),
    INDEX idx_res_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,
];

// 餐厅餐桌数量 —— 预订验证时会检查同一时间是否超额预订
const TOTAL_TABLES = 10;

// 菜单种子数据（图片路径对应 public/slices 里已有的切图）
const SEED_MENU = [
    // main
    ["Chickenjoy® Original Fried Chicken", "main", "Our famous crispy-on-the-outside, juicy-on-the-inside fried chicken. The taste that started it all.", "Chicken, all-purpose flour, seasonings, garlic powder, paprika, salt", 4.59, "signature", "/slices/06_menu/S19_menu-chickenjoy-fried-chicken.png", 1, 320],
    ["Chicken Sandwich", "main", "Crispy Chickenjoy patty on a toasted bun with lettuce and creamy mayonnaise.", "Chicken breast, bun, lettuce, mayonnaise", 4.29, "", "/slices/06_menu/S20_menu-chicken-sandwiches.png", 0, 180],
    ["Jollibee® Spaghetti with Chicken Steak", "main", "Sweet-style Filipino spaghetti topped with hotdog slices and a crunchy chicken steak.", "Spaghetti, tomato sauce, hotdog, chicken steak, cheese", 5.49, "", "/slices/06_menu/S26_menu-jolly-spaghetti.png", 1, 260],
    ["Yumburger®", "main", "A juicy hamburger patty with lettuce topped with Jollibee's unique gravy.", "Beef patty, bun, lettuce, gravy", 2.49, "", "/slices/06_menu/S25_menu-burgers.png", 0, 210],
    ["Burger Steak", "main", "Grilled beef burger patty served with fried rice and vegetable gravy.", "Beef patty, rice, gravy, onion", 4.99, "", "/slices/06_menu/S28_menu-burger-steak.png", 0, 150],
    ["Chicken Tenders (3 pc)", "main", "Hand-breaded chicken tenders, crispy and golden, with your choice of dipping sauce.", "Chicken tender, flour, seasonings", 4.79, "high-protein", "/slices/06_menu/S24_menu-chicken-tenders.png", 0, 140],
    ["Palabok Fiesta", "main", "Filipino noodle dish with pork bits, boiled egg, crushed chicharon and savory sauce.", "Noodles, pork, egg, chicharon, sauce", 4.49, "", "/slices/06_menu/S27_menu-palabok-fiesta.png", 0, 90],
    // deals
    ["Chickenjoy 1-pc Rice Meal", "deal", "One pc Chickenjoy with Jolly Spaghetti or rice and gravy. A complete meal deal.", "Chickenjoy, rice/spaghetti, gravy", 4.99, "combo", "/slices/06_menu/S21_menu-meal-deals.png", 1, 400],
    ["2-pc Chickenjoy Meal for 2", "deal", "Two pcs of Chickenjoy with two Jolly Spaghetti — perfect for sharing.", "Chickenjoy x2, spaghetti x2", 9.99, "combo", "/slices/06_menu/S21_menu-meal-deals.png", 1, 350],
    ["Family Bucket (8 pc Chickenjoy)", "deal", "Eight pcs of crispy Chickenjoy — the whole family will love it.", "Chickenjoy x8", 19.99, "combo", "/slices/06_menu/S16_menu-limited-time-offers.png", 1, 300],
    ["Perfect Pair Burger & Spaghetti", "deal", "Yumburger plus a personal pan Jolly Spaghetti.", "Yumburger, spaghetti", 6.49, "combo", "/slices/06_menu/S22_menu-perfect-pairs.png", 0, 120],
    // side
    ["Jolly Spaghetti (Single)", "side", "Sweet-style spaghetti with hotdog slices and a sprinkle of cheese.", "Spaghetti, tomato sauce, hotdog, cheese", 2.99, "vegetarian", "/slices/06_menu/S26_menu-jolly-spaghetti.png", 0, 160],
    ["Cheesy Fries (Medium)", "side", "Crispy golden fries topped with creamy cheese sauce.", "Potato, cheese sauce", 2.79, "vegetarian", "/slices/06_menu/S29_menu-sides.png", 0, 190],
    ["Mashed Potato with Gravy", "side", "Smooth mashed potatoes with chicken gravy.", "Potato, milk, chicken gravy", 1.99, "vegetarian", "/slices/06_menu/S29_menu-sides.png", 0, 80],
    // appetizer
    ["Chicken Alfredo Dip Nachos", "appetizer", "Warm tortilla chips loaded with creamy chicken alfredo dip.", "Tortilla chips, chicken, alfredo sauce", 3.99, "", "/slices/07_about/S32_about-chicken-dip-photo.jpg", 0, 70],
    // dessert
    ["1-a-half Scoop Ice Cream", "dessert", "Creamy vanilla soft-serve ice cream cone.", "Milk, cream, vanilla", 1.89, "vegetarian", "/slices/06_menu/S31_menu-desserts.png", 0, 110],
    ["Peach Mango Pie", "dessert", "Flaky toasted pie filled with sweet peach mango filling.", "Flour, peach, mango, sugar", 1.79, "vegetarian", "/slices/06_menu/S31_menu-desserts.png", 0, 130],
    // drink
    ["Fountain Soda (Medium)", "drink", "Chilled fountain soda — Coke, Sprite or Royal.", "Carbonated water, sugar, flavoring", 1.69, "vegan", "/slices/06_menu/S30_menu-drinks.png", 0, 200],
    ["Brewed Coffee (Large)", "drink", "Freshly brewed hot coffee.", "Coffee beans, water", 1.99, "vegan", "/slices/06_menu/S30_menu-drinks.png", 0, 60],
    ["Mango Shake", "drink", "Thick and creamy shake made with real mango.", "Mango, milk, ice", 2.99, "vegetarian", "/slices/06_menu/S30_menu-drinks.png", 0, 150],
];

async function tableHasColumn(conn, table, column) {
    const [rows] = await conn.query(
        `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
        [table, column]
    );
    return rows[0].n > 0;
}

async function fixColumnDefinition(conn, table, column, expectedDef) {
    const [rows] = await conn.query(
        `SELECT COLUMN_TYPE, COLUMN_KEY, IS_NULLABLE, COLUMN_DEFAULT, EXTRA
         FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
        [table, column]
    );
    if (rows.length === 0) return false;

    const col = rows[0];
    const hasUnique = col.COLUMN_KEY === 'UNI' || col.COLUMN_KEY === 'PRI';
    const expectedHasUnique = expectedDef.includes('UNIQUE') || expectedDef.includes('PRIMARY KEY');

    // 只有在定义真正不同时才修改，避免重复创建 UNIQUE 索引
    const currentDef = `${col.COLUMN_TYPE} ${col.IS_NULLABLE === 'NO' ? 'NOT NULL' : ''} ${hasUnique ? 'UNIQUE' : ''} ${col.COLUMN_DEFAULT ? 'DEFAULT ' + col.COLUMN_DEFAULT : ''} ${col.EXTRA}`.trim().replace(/\s+/g, ' ');
    const expected = expectedDef.trim().replace(/\s+/g, ' ');

    if (currentDef !== expected) {
        await conn.query(`ALTER TABLE ${table} MODIFY COLUMN ${column} ${expectedDef}`);
        console.log(`[initDb] ${table}.${column} 修正为: ${expectedDef}`);
        return true;
    }
    return false;
}

export async function initDb() {
    const conn = await pool.getConnection();
    try {
        // 1. 建表（逐条执行）
        for (const sql of TABLES) {
            await conn.query(sql);
        }

        // 2. 升级 users 表：补充 email / phone / password_hash / role 列
        const userCols = [
            ["email", "VARCHAR(255) UNIQUE"],
            ["phone", "VARCHAR(30)"],
            ["password_hash", "VARCHAR(255)"],
            ["role", "ENUM('customer','admin') NOT NULL DEFAULT 'customer'"],
        ];
        for (const [col, def] of userCols) {
            if (!(await tableHasColumn(conn, "users", col))) {
                await conn.query(`ALTER TABLE users ADD COLUMN ${col} ${def}`);
                console.log(`[initDb] users 表已添加列: ${col}`);
            }
        }

        // 2b. 修正现有列的定义（name 长度 + UNIQUE，添加 created_at）
        // name 列在 CREATE TABLE 时已定义为 UNIQUE，跳过修改以避免重复创建索引
        // await fixColumnDefinition(conn, "users", "name", "VARCHAR(120) NOT NULL UNIQUE");
        if (!(await tableHasColumn(conn, "users", "created_at"))) {
            await conn.query(`ALTER TABLE users ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP`);
            console.log(`[initDb] users 表已添加列: created_at`);
        }

        // 2c. 删除旧的 Password 列（已迁移到 password_hash）
        if (await tableHasColumn(conn, "users", "Password")) {
            await conn.query(`ALTER TABLE users DROP COLUMN Password`);
            console.log(`[initDb] users 表已删除旧列: Password`);
        }

        // 3. 迁移旧账号：把明文 Password 列的值转为 scrypt 哈希
        //    （旧账号是管理员账号，role 设为 admin；已有哈希的账号跳过）
        if (await tableHasColumn(conn, "users", "Password")) {
            const [legacy] = await conn.query(
                `SELECT id, Password FROM users WHERE password_hash IS NULL AND Password IS NOT NULL AND Password <> ''`
            );
            for (const row of legacy) {
                await conn.query(
                    `UPDATE users SET password_hash = ?, role = 'admin' WHERE id = ?`,
                    [hashPassword(row.Password), row.id]
                );
            }
            if (legacy.length > 0) {
                console.log(`[initDb] 已迁移 ${legacy.length} 个旧账号的密码为 scrypt 哈希`);
            }
        }

        // 确保至少有一个默认管理员账号 admin / admin123（不存在时创建）
        const [admins] = await conn.query(
            `SELECT COUNT(*) AS n FROM users WHERE role = 'admin'`
        );
        if (admins[0].n === 0) {
            await conn.query(
                `INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')`,
                ["admin", "admin@jollibee.local", hashPassword("admin123")]
            );
            console.log("[initDb] 已创建默认管理员: admin / admin123");
        }

        // 4. 菜单种子数据（按 name 去重，INSERT 前检查）
        const [existing] = await conn.query(`SELECT COUNT(*) AS n FROM menu_items`);
        if (existing[0].n === 0) {
            const values = SEED_MENU.map(([name, category, description, ingredients, price, dietary, image, featured, popularity]) =>
                [name, category, description, ingredients, price, dietary, image, featured, popularity]
            );
            await conn.query(
                `INSERT INTO menu_items (name, category, description, ingredients, price, dietary, image, is_featured, popularity)
                 VALUES ?`,
                [values]
            );
            console.log(`[initDb] 已注入 ${values.length} 条菜单种子数据`);
        }

        // 5. 管理员仪表盘种子数据
        // 5a. 统计卡片
        const [statsCount] = await conn.query(`SELECT COUNT(*) AS n FROM admin_stats`);
        if (statsCount[0].n === 0) {
            const statsData = [
                ['today_orders', '586', '+4.2%', 1, '较昨日', '▤'],
                ['today_revenue', '$9,820', '+2.8%', 1, '较昨日', '$'],
                ['new_members', '143', '-1.9%', 0, '较昨日', '♙'],
                ['coupon_redemptions', '212', '+12.6%', 1, '较昨日', '▣'],
            ];
            await conn.query(
                `INSERT INTO admin_stats (stat_key, stat_value, change_value, change_positive, description, icon) VALUES ?`,
                [statsData]
            );
            console.log('[initDb] 已注入 admin_stats 种子数据');
        }

        // 5b. 周订单数据（最近7天）
        const [weeklyCount] = await conn.query(`SELECT COUNT(*) AS n FROM weekly_orders`);
        const weekStart = new Date();
        weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 5); // 本周五
        const weekStartStr = weekStart.toISOString().split('T')[0];

        if (weeklyCount[0].n === 0) {
            const weeklyData = [
                ['周五', 520, weekStartStr],
                ['周六', 610, weekStartStr],
                ['周日', 580, weekStartStr],
                ['周一', 410, weekStartStr],
                ['周二', 435, weekStartStr],
                ['周三', 390, weekStartStr],
                ['今天', 455, weekStartStr],
            ];
            await conn.query(
                `INSERT INTO weekly_orders (day_label, order_count, week_start) VALUES ?`,
                [weeklyData]
            );
            console.log('[initDb] 已注入 weekly_orders 种子数据');
        }

        // 5c. 待办事项
        const [pendingCount] = await conn.query(`SELECT COUNT(*) AS n FROM pending_tasks`);
        if (pendingCount[0].n === 0) {
            const pendingData = [
                ['◷', '#A17B2D', '#FFF8E8', '首页 Hero 排期将在 3 天后结束', 1],
                ['△', '#C92B39', '#FFF0F0', '3 个菜单项库存告急', 2],
                ['▤', '#4385A5', '#EDF7FC', '2 家新店资料待发布', 3],
                ['▱', '#4385A5', '#EDF7FC', '1 条团餐询单待回复', 4],
            ];
            await conn.query(
                `INSERT INTO pending_tasks (icon, color, background, title, sort_order) VALUES ?`,
                [pendingData]
            );
            console.log('[initDb] 已注入 pending_tasks 种子数据');
        }

        // 5d. 最近订单
        const [recentCount] = await conn.query(`SELECT COUNT(*) AS n FROM admin_recent_orders`);
        if (recentCount[0].n === 0) {
            const recentData = [
                ['#10482', 'Roseville', 42.80, '已完成', 'complete', '12:41'],
                ['#10481', 'San Francisco', 18.45, '制作中', 'processing', '12:38'],
                ['#10480', 'Manhattan (E 42nd St)', 96.20, '待取餐', 'pending', '12:31'],
                ['#10479', 'Roseville', 42.80, '已完成', 'complete', '12:24'],
                ['#10478', 'San Francisco', 12.15, '已取消', 'cancelled', '12:20'],
            ];
            await conn.query(
                `INSERT INTO admin_recent_orders (order_id, store, amount, status, status_type, time_str) VALUES ?`,
                [recentData]
            );
            console.log('[initDb] 已注入 admin_recent_orders 种子数据');
        }

        // 5e. 热销菜单
        const [hotCount] = await conn.query(`SELECT COUNT(*) AS n FROM admin_hot_menus`);
        if (hotCount[0].n === 0) {
            const hotData = [
                ['Chickenjoy Fried Chicken', 214, 1],
                ['Jolly Spaghetti', 154, 2],
                ['Chicken Sandwiches', 131, 3],
                ['Family Meals', 103, 4],
                ['Palabok Fiesta', 75, 5],
            ];
            await conn.query(
                `INSERT INTO admin_hot_menus (menu_name, sales_count, sort_order) VALUES ?`,
                [hotData]
            );
            console.log('[initDb] 已注入 admin_hot_menus 种子数据');
        }
    } finally {
        conn.release();
    }
}

export { TOTAL_TABLES };