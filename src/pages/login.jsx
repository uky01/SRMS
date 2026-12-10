// 顾客登录页（Jollibee 红黄配色）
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

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { login: doLogin } = useAuth();

    async function handleLogin(e) {
        e.preventDefault();
        if (loading) return;

        setError('');
        setLoading(true);

        try {
            const data = await doLogin(username, password);

            // 管理员跳到 dashboard，顾客跳回首页
            if (data.user?.role === 'admin') {
                navigate('/dashboard');
            } else {
                navigate('/');
            }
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
                <h4 className="text-center mb-1">Sign in to your account</h4>
                <p className="text-center text-muted mb-4" style={{ fontSize: '14px' }}>
                    Order food, book tables and track your orders
                </p>

                {error && (
                    <div className="alert alert-danger py-2" style={{ fontSize: '14px' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin}>
                    <input
                        style={styles.input}
                        type="text"
                        placeholder="Username or email"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        required
                    />
                    <input
                        style={styles.input}
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                    />
                    <button style={styles.btn} disabled={loading}>
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>

                <p className="text-center mt-3 mb-0" style={{ fontSize: '14px' }}>
                    New to Jollibee?{' '}
                    <Link to="/signup" className="text-danger fw-bold text-decoration-none">
                        Create an account
                    </Link>
                </p>
                <p className="text-center mt-2 mb-0" style={{ fontSize: '13px' }}>
                    <Link to="/" className="text-muted text-decoration-none">← Back to home</Link>
                </p>
            </div>
        </div>
    );
}