import mysql from "mysql2/promise";
import dotenv from "dotenv";
// 因为使用了es6 以上的import语法，所以需要使用node:process来导入process模块
import process from "node:process";
import session from "express-session";
import MySQLStoreFactory from "express-mysql-session";

dotenv.config();

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    waitForConnections: true,
    connectionLimit: 10
});

export default pool;

const MySQLStore = MySQLStoreFactory(session);
//mysqlstore 是 MySQLStore 的实例化对象，sessionStore 是 express-session 的 store 对象
// 改为读取 .env，避免硬编码连接信息
const sessionStore = new MySQLStore({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    createDatabaseTable: true
});

export { sessionStore };