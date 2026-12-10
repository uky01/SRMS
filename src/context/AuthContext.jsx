// 认证全局状态（React Context）
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // 刷新用户状态
    const refreshUser = async () => {
        try {
            const data = await apiFetch('/session');
            setUser(data.user);
        } catch {
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    // 初始加载
    useEffect(() => {
        refreshUser();
    }, []);

    const login = async (username, password) => {
        const data = await apiFetch('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
        setUser(data.user);
        return data;
    };

    const signup = async (name, email, phone, password) => {
        const data = await apiFetch('/auth/signup', {
            method: 'POST',
            body: JSON.stringify({ name, email, phone, password })
        });
        setUser(data.user);
        return data;
    };

    const logout = async () => {
        await apiFetch('/auth/logout', { method: 'POST' });
        setUser(null);
    };

    const value = useMemo(() => ({
        user,
        loading,
        login,
        signup,
        logout,
        refreshUser
    }), [user]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}