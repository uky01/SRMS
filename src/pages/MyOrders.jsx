// 我的订单页：订单列表 + 状态更新 + 取消订单
import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { apiFetch } from '../services/api.js';

const STATUS_META = {
    pending: { label: 'Pending', color: '#A17B2D', bg: '#FFF8E8' },
    preparing: { label: 'Preparing', color: '#3A8DB5', bg: '#EDF7FC' },
    ready: { label: 'Ready!', color: '#299B72', bg: '#E8F7F0' },
    completed: { label: 'Completed', color: '#555', bg: '#F0F0F0' },
    cancelled: { label: 'Cancelled', color: '#C92B39', bg: '#FFF0F0' },
};

const styles = {
    red: '#C92B39',
    yellow: '#FFC72C'
};

export default function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [detail, setDetail] = useState(null); // 展开的订单明细
    const location = useLocation();
    const justPlaced = location.state?.justPlaced;

    async function loadOrders() {
        try {
            const data = await apiFetch('/orders');
            setOrders(data.orders);
        } catch (err) {
            if (err.status === 401) {
                setError('Please log in to view your orders.');
            } else {
                setError(err.message || 'Failed to load orders');
            }
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => { loadOrders(); }, []);

    async function handleCancel(id) {
        if (!window.confirm('Cancel this order?')) return;
        try {
            await apiFetch(`/orders/${id}/cancel`, { method: 'POST' });
            loadOrders();
        } catch (err) {
            alert(err.message);
        }
    }

    async function toggleDetail(id) {
        if (detail?.id === id) { setDetail(null); return; }
        try {
            const data = await apiFetch(`/orders/${id}`);
            setDetail({ id, items: data.items });
        } catch (err) {
            alert(err.message);
        }
    }

    return (
        <div className="container-fluid" style={{ background: '#F7F3EE', minHeight: '100vh' }}>
            <div className="container py-4" style={{ maxWidth: '800px' }}>
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                    <h2 className="fw-bold mb-0" style={{ color: styles.red }}>My Orders</h2>
                    <Link to="/" className="text-decoration-none fw-semibold" style={{ color: styles.red }}>
                        ← Back to home
                    </Link>
                </div>

                {justPlaced && (
                    <div className="alert alert-success">
                        🎉 Order #{justPlaced.id} placed successfully — total ${Number(justPlaced.total).toFixed(2)}!
                        You can follow its status below.
                    </div>
                )}

                {loading && <div className="text-center py-5"><div className="spinner-border" style={{ color: styles.red }} /></div>}

                {error && (
                    <div className="alert alert-danger">
                        {error}{' '}
                        <Link to="/login" className="fw-bold">Sign in</Link>
                    </div>
                )}

                {!loading && !error && orders.length === 0 && (
                    <div className="text-center py-5 text-muted">
                        <p className="fs-5">No orders yet.</p>
                        <Link to="/menu" className="btn rounded-pill px-4 fw-bold" style={{ background: styles.yellow, color: '#222' }}>
                            Order something delicious
                        </Link>
                    </div>
                )}

                {!loading && !error && orders.map(order => {
                    const meta = STATUS_META[order.status] || STATUS_META.pending;
                    return (
                        <div key={order.id} className="bg-white rounded-4 shadow-sm p-3 mb-3">
                            <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                                <div>
                                    <div className="fw-bold">Order #{order.id}</div>
                                    <div className="text-muted" style={{ fontSize: '13px' }}>
                                        {new Date(order.created_at).toLocaleString()} · {order.order_type === 'delivery' ? `Delivery to ${order.store}` : `Pickup at ${order.store}`}
                                    </div>
                                </div>
                                <div className="text-end">
                                    <span className="badge rounded-pill px-3 py-2" style={{ background: meta.bg, color: meta.color, fontWeight: 700 }}>
                                        {meta.label}
                                    </span>
                                    <div className="fw-bold mt-1" style={{ color: styles.red }}>${Number(order.total).toFixed(2)}</div>
                                </div>
                            </div>

                            {/* 状态进度条 */}
                            {['pending', 'preparing', 'ready', 'completed'].includes(order.status) && (
                                <div className="d-flex gap-1 mt-3">
                                    {['pending', 'preparing', 'ready', 'completed'].map((s, i, arr) => {
                                        const activeIdx = arr.indexOf(order.status);
                                        return (
                                            <div key={s} className="flex-grow-1" style={{
                                                height: '5px', borderRadius: '3px',
                                                background: i <= activeIdx ? styles.yellow : '#eee'
                                            }} />
                                        );
                                    })}
                                </div>
                            )}

                            <div className="d-flex gap-2 mt-3">
                                <button className="btn btn-sm btn-outline-secondary rounded-pill" onClick={() => toggleDetail(order.id)}>
                                    {detail?.id === order.id ? 'Hide items' : 'View items'}
                                </button>
                                {order.status === 'pending' && (
                                    <button className="btn btn-sm btn-outline-danger rounded-pill" onClick={() => handleCancel(order.id)}>
                                        Cancel order
                                    </button>
                                )}
                            </div>

                            {detail?.id === order.id && (
                                <div className="border-top mt-3 pt-2">
                                    {detail.items.map((it, i) => (
                                        <div key={i} className="d-flex justify-content-between py-1" style={{ fontSize: '14px' }}>
                                            <span>{it.name} × {it.qty}</span>
                                            <span>${(Number(it.unit_price) * it.qty).toFixed(2)}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}