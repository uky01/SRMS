
import React, { useState } from 'react';
import API_URL from '../src/services/api.js';
import {useNavigate} from 'react-router-dom';

export default function Admin_login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    async function handleLogin(e) {
        e.preventDefault();
      
        // Prevent duplicate submission
        if (loading) return;

        setError('');
        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/auth/admin/login`, {
                method: 'POST',

                // Allow browser to receive and send Session Cookie
                credentials: 'include',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    username,
                    password
                })
            });

            const data = await response.json();

            // Login failed
            if (!response.ok) {
                setError(data.message || 'Invalid username or password');
                return;
            }

            // Login success, redirect to Dashboard
            navigate('/dashboard');

        } catch (error) {
            console.error('Login error:', error);

            setError(
                'Unable to connect to the server. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="container mt-5">  

            <div className="row justify-content-center">

                <div className="col-12 col-sm-8 col-md-4">

                    <div className="card p-4 shadow-sm border-0">

                        <img
                            className="img-fluid"
                            src="../src/assets/logo/admin-logo-mark.svg"
                            alt="Jollibee Admin"
                            style={{
                                width: '48px',
                                height: '48px',
                                margin: '0 auto'
                            }}
                        />

                        <h2 className="text-center mb-4">
                            Jollibee Admin
                        </h2>

                        <form onSubmit={handleLogin}>

                            {/* Username */}
                            <div className="mb-3">

                                <label className="form-label">
                                    Username
                                </label>

                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Please Input your username or mailbox"
                                    value={username}
                                    onChange={(e) =>
                                        setUsername(e.target.value)
                                    }
                                    required
                                    autoComplete="username"
                                />

                            </div>

                            {/* Password */}
                            <div className="mb-3">

                                <label className="form-label">
                                    Password
                                </label>

                                <input
                                    type="password"
                                    className="form-control"
                                    placeholder="Please Input your password"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    required
                                    autoComplete="current-password"
                                />

                            </div>

                            {/* Remember me */}
                            <div className="d-flex justify-content-between align-items-center mb-4">

                                <div className="form-check">

                                    <input
                                        type="checkbox"
                                        className="form-check-input"
                                        id="rememberMe"
                                    />

                                    <label
                                        className="form-check-label"
                                        htmlFor="rememberMe"
                                    >
                                        Remember me
                                    </label>

                                </div>

                                <a
                                    href="#"
                                    className="text-decoration-none text-danger"
                                    onClick={(e) => e.preventDefault()}
                                >
                                    Forgot password?
                                </a>

                            </div>

                            {/* Error message */}
                            {error && (
                                <div className="alert alert-danger">
                                    {error}
                                </div>
                            )}

                            {/* Login button */}
                            <button
                                type="submit"
                                className="btn btn-danger w-100 rounded-pill py-2"
                                disabled={loading}
                            >
                                {loading ? 'Logging in...' : 'Login'}
                            </button>

                        </form>

                    </div>

                </div>

            </div>

        </div>
    );
}
