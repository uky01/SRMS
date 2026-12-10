// 顾客注册页（Jollibee 红黄配色）
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const styles = {
    page: {
        minHeight: '100vh',
        background: 'linear-gradient(160deg, #C92B39 0%, #8f1d28 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px'
    },
    card: {
        width: '100%',
        maxWidth: '420px',
        background: '#fff',
        borderRadius: '16px',
        padding: '36px 32px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
    },
    logo: {
        width: '72px',
        display: 'block',
        margin: '0 auto 16px'
    },
    input: {
        width: '100%',
        padding: '12px 14px',
        borderRadius: '8px',
        border: '1px solid #ddd',
        marginBottom: '14px',
        fontSize: '15px'
    },
    btn: {
        width: '100%',
        padding: '13px',
        borderRadius: '24px',
        border: 'none',
        background: '#FFC72C',
        color: '#222',
        fontWeight: 700,
        fontSize: '16px',
        cursor: 'pointer'
    }
};

export default function Signup() {
    const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { signup: doSignup } = useAuth();

    function set(field, value) {
        setForm(prev => ({ ...prev, [field]: value }));
    }

    async function handleSignup(e) {
        e.preventDefault();
        if (loading) return;

        setError('');

        // 前端验证：两次密码一致
        if (form.password !== form.confirm) {
            setError('Passwords do not match');
            return;
        }

        setLoading(true);
        try {
            await doSignup(form.name, form.email, form.phone, form.password);
            // 注册成功后端已写入 session，直接回首页
            navigate('/');
        } catch (err) {
            setError(err.message || 'Unable to connect to the server. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div style={styles.page}>
            <div style={styles.card}>
                <img src="/slices/00_global/S01_logo-jollibee-header.png" alt="Jollibee" style={styles.logo} />
                <h4 className="text-center mb-1">Create your account</h4>
                <p className="text-center text-muted mb-4" style={{ fontSize: '14px' }}>
                    Join Jollibee Rewards and order in seconds
                </p>

                {error && (
                    <div className="alert alert-danger py-2" style={{ fontSize: '14px' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSignup}>
                    <input
                        style={styles.input}
                        type="text"
                        placeholder="Username"
                        value={form.name}
                        onChange={e => set('name', e.target.value)}
                        required
                    />
                    <input
                        style={styles.input}
                        type="email"
                        placeholder="Email address"
                        value={form.email}
                        onChange={e => set('email', e.target.value)}
                        required
                    />
                    <input
                        style={styles.input}
                        type="tel"
                        placeholder="Phone (optional)"
                        value={form.phone}
                        onChange={e => set('phone', e.target.value)}
                    />
                    <input
                        style={styles.input}
                        type="password"
                        placeholder="Password (min 6 characters)"
                        value={form.password}
                        onChange={e => set('password', e.target.value)}
                        minLength={6}
                        required
                    />
                    <input
                        style={styles.input}
                        type="password"
                        placeholder="Confirm password"
                        value={form.confirm}
                        onChange={e => set('confirm', e.target.value)}
                        required
                    />
                    <button style={styles.btn} disabled={loading}>
                        {loading ? 'Creating account...' : 'Sign Up'}
                    </button>
                </form>

                <p className="text-center mt-3 mb-0" style={{ fontSize: '14px' }}>
                    Already have an account?{' '}
                    <Link to="/login" className="text-danger fw-bold text-decoration-none">
                        Sign in
                    </Link>
                </p>
                <p className="text-center mt-2 mb-0" style={{ fontSize: '13px' }}>
                    <Link to="/" className="text-muted text-decoration-none">← Back to home</Link>
                </p>
            </div>
        </div>
    );
}