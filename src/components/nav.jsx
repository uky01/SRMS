import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'

// 前台导航栏：Logo + 菜单/预订/我的订单 + 购物车角标 + 登录状态
export default function Nav() {
    const { user, logout } = useAuth();
    const cart = useCart();

    return (
        <div className="row" id="A02">
            <div className="col-12">
                <div className="container-fluid d-flex align-items-center justify-content-between py-2 px-4"
                    style={{ borderBottom: '1px solid #eee', background: '#fff' }}>

                    {/* Logo */}
                    <Link className="navbar-brand d-flex align-items-center gap-2 m-0" to="/">
                        <img src="/slices/00_global/S01_logo-jollibee-header.png" alt="Jollibee"
                            style={{ height: '44px' }} />
                    </Link>

                    {/* 导航链接 */}
                    <nav className="d-flex align-items-center gap-3 flex-wrap">
                        <Link className="nav-link fw-semibold p-0 px-2" to="/menu" style={{ color: '#C92B39' }}>
                            Menu
                        </Link>
                        <Link className="nav-link fw-semibold p-0 px-2 text-dark" to="/reserve">
                            Reserve
                        </Link>
                        <Link className="nav-link fw-semibold p-0 px-2 text-dark" to="/orders">
                            My Orders
                        </Link>

                        {/* 购物车（带数量角标） */}
                        <Link to="/checkout" className="btn btn-sm rounded-pill position-relative px-3 fw-bold"
                            style={{ background: '#FFC72C', color: '#222' }}>
                            🛒 Cart
                            {cart.count > 0 && (
                                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                                    {cart.count}
                                </span>
                            )}
                        </Link>

                        {/* 登录 / 用户菜单 */}
                        {user ? (
                            <div className="dropdown">
                                <button className="btn btn-sm btn-outline-danger rounded-pill dropdown-toggle fw-semibold"
                                    data-bs-toggle="dropdown">
                                    👤 {user.username}
                                </button>
                                <ul className="dropdown-menu dropdown-menu-end">
                                    <li><Link className="dropdown-item" to="/orders">My Orders</Link></li>
                                    <li><Link className="dropdown-item" to="/reserve">My Reservations</Link></li>
                                    {user.role === 'admin' && (
                                        <li><Link className="dropdown-item" to="/dashboard">Admin Dashboard</Link></li>
                                    )}
                                    <li><hr className="dropdown-divider" /></li>
                                    <li><button className="dropdown-item text-danger" onClick={logout}>Logout</button></li>
                                </ul>
                            </div>
                        ) : (
                            <Link to="/login" className="btn btn-sm rounded-pill px-3 fw-bold"
                                style={{ background: '#C92B39', color: '#fff' }}>
                                Sign in
                            </Link>
                        )}
                    </nav>
                </div>
            </div>
        </div>
    )
}