import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children }) {
    const [authenticated, setAuthenticated] = useState(null);

    useEffect(() => {
        async function checkSession() {
            try {
                const response = await fetch(
                    'http://localhost:8000/api/auth/admin/session',
                    {
                        method: 'GET',
                        credentials: 'include'
                    }
                );

                const data = await response.json();

                // 后端返回 200 且 success 为 true，才视为已登录
                setAuthenticated(
                    response.ok && data.success === true
                );
            } catch (error) {
                console.error('Session check failed:', error);
                setAuthenticated(false);
            }
        }

        checkSession();
    }, []);

    // 等待后端检查登录状态
    if (authenticated === null) {
        return <div>Checking login...</div>;
    }

    // 未登录，跳转到管理员登录页
    if (!authenticated) {
        return <Navigate to="/admin" replace />;
    }

    // 已登录，显示 Dashboard
    return children;
}