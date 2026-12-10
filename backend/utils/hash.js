// 密码哈希工具：使用 Node 内置 crypto 模块的 scrypt 算法
// 不需要额外安装 bcrypt —— scrypt 同样是强密码哈希算法（抗暴力破解）
import crypto from "node:crypto";

const KEYLEN = 64;

/**
 * 生成密码哈希，格式: scrypt$<salt hex>$<hash hex>
 */
export function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = crypto.scryptSync(password, salt, KEYLEN).toString("hex");
    return `scrypt$${salt}$${hash}`;
}

/**
 * 验证密码是否匹配哈希
 */
export function verifyPassword(password, stored) {
    if (!stored || typeof stored !== "string") return false;

    const parts = stored.split("$");
    if (parts.length !== 3 || parts[0] !== "scrypt") return false;

    const [, salt, hash] = parts;
    const candidate = crypto.scryptSync(password, salt, KEYLEN);
    const expected = Buffer.from(hash, "hex");

    // 使用 timingSafeEqual 防止时序攻击
    if (candidate.length !== expected.length) return false;
    return crypto.timingSafeEqual(candidate, expected);
}