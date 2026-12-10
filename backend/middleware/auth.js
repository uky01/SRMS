// 认证与授权中间件
// requireLogin: 必须登录（顾客或管理员）
// requireCustomer: 必须是顾客角色
// requireAdmin: 必须是管理员角色

export function requireLogin(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            success: false,
            message: 'Please log in first'
        });
    }
    next();
}

export function requireCustomer(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            success: false,
            message: 'Please log in first'
        });
    }
    if (req.session.user.role !== 'customer') {
        return res.status(403).json({
            success: false,
            message: 'Customer account required'
        });
    }
    next();
}

export function requireAdmin(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            success: false,
            message: 'Not logged in'
        });
    }
    if (req.session.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Admin access required'
        });
    }
    next();
}