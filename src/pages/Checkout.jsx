// 结账页：购物车确认 + 外卖/自取选择 + 模拟支付下单
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../services/api.js';
import { useCart } from '../context/CartContext.jsx';

const STORES = ['Roseville', 'San Francisco', 'Manhattan (E 42nd St)'];

const styles = {
    red: '#C92B39',
    yellow: '#FFC72C'
};

export default function Checkout() {
    const cart = useCart();
    const navigate = useNavigate();

    const [orderType, setOrderType] = useState('pickup');
    const [store, setStore] = useState(STORES[0]);
    const [address, setAddress] = useState('');
    const [note, setNote] = useState('');
    const [placing, setPlacing] = useState(false);
    const [error, setError] = useState('');

    async function handlePlaceOrder() {
        setError('');
        setPlacing(true);
        try {
            const data = await apiFetch('/orders', {
                method: 'POST',
                body: JSON.stringify({
                    items: cart.items.map(i => ({ menuId: i.menuId, qty: i.qty })),
                    orderType,
                    store: orderType === 'delivery' ? store : store,
                    address,
                    note
                })
            });

            // 下单成功：清空购物车，跳转到订单页
            cart.clearCart();
            navigate('/orders', { state: { justPlaced: data.order } });
        } catch (err) {
            setError(err.message || 'Failed to place your order');
        } finally {
            setPlacing(false);
        }
    }

    if (cart.items.length === 0) {
        return (
            <div className="container-fluid" style={{ background: '#F7F3EE', minHeight: '100vh' }}>
                <div className="container py-5 text-center" style={{ maxWidth: '700px' }}>
                    <h3 className="fw-bold mb-3" style={{ color: styles.red }}>Your cart is empty</h3>
                    <p className="text-muted">Add some delicious Jollibee items first!</p>
                    <Link to="/menu" className="btn rounded-pill px-4 fw-bold" style={{ background: styles.yellow, color: '#222' }}>
                        Browse the menu
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="container-fluid" style={{ background: '#F7F3EE', minHeight: '100vh' }}>
            <div className="container py-4" style={{ maxWidth: '900px' }}>
                <h2 className="fw-bold mb-4" style={{ color: styles.red }}>Checkout</h2>

                {error && <div className="alert alert-danger">{error}</div>}

                <div className="row g-4">
                    {/* 左：购物车明细 */}
                    <div className="col-12 col-md-7">
                        <div className="bg-white rounded-4 shadow-sm p-3">
                            <h6 className="fw-bold mb-3">Your order</h6>
                            {cart.items.map(item => (
                                <div key={item.menuId} className="d-flex justify-content-between align-items-center border-bottom py-2">
                                    <div>
                                        <div className="fw-semibold" style={{ fontSize: '14px' }}>{item.name}</div>
                                        <div className="text-muted" style={{ fontSize: '13px' }}>${item.price.toFixed(2)} each</div>
                                    </div>
                                    <div className="d-flex align-items-center gap-2">
                                        <button className="btn btn-sm btn-outline-secondary rounded-circle"
                                            style={{ width: '30px', height: '30px' }}
                                            onClick={() => cart.updateQty(item.menuId, item.qty - 1)}>−</button>
                                        <span style={{ minWidth: '24px', textAlign: 'center' }}>{item.qty}</span>
                                        <button className="btn btn-sm btn-outline-secondary rounded-circle"
                                            style={{ width: '30px', height: '30px' }}
                                            onClick={() => cart.updateQty(item.menuId, item.qty + 1)}>+</button>
                                        <button className="btn btn-sm text-danger ms-2"
                                            onClick={() => cart.removeItem(item.menuId)}>✕</button>
                                    </div>
                                </div>
                            ))}
                            <div className="d-flex justify-content-between align-items-center pt-3">
                                <span className="fw-bold">Total</span>
                                <span className="fw-bold fs-5" style={{ color: styles.red }}>
                                    ${cart.total.toFixed(2)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* 右：配送方式 + 模拟支付 */}
                    <div className="col-12 col-md-5">
                        <div className="bg-white rounded-4 shadow-sm p-3">
                            <h6 className="fw-bold mb-3">Delivery or pickup?</h6>

                            <div className="btn-group w-100 mb-3" role="group">
                                <input type="radio" className="btn-check" id="typePickup" name="orderType"
                                    checked={orderType === 'pickup'} onChange={() => setOrderType('pickup')} />
                                <label className="btn btn-outline-danger" htmlFor="typePickup">Pickup</label>

                                <input type="radio" className="btn-check" id="typeDelivery" name="orderType"
                                    checked={orderType === 'delivery'} onChange={() => setOrderType('delivery')} />
                                <label className="btn btn-outline-danger" htmlFor="typeDelivery">Delivery</label>
                            </div>

                            <label className="form-label" style={{ fontSize: '13px' }}>Store</label>
                            <select className="form-select mb-3" value={store} onChange={e => setStore(e.target.value)}>
                                {STORES.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>

                            {orderType === 'delivery' && (
                                <>
                                    <label className="form-label" style={{ fontSize: '13px' }}>Delivery address</label>
                                    <input
                                        className="form-control mb-3"
                                        type="text"
                                        placeholder="Street, city, ZIP"
                                        value={address}
                                        onChange={e => setAddress(e.target.value)}
                                    />
                                </>
                            )}

                            <label className="form-label" style={{ fontSize: '13px' }}>Note (optional)</label>
                            <input
                                className="form-control mb-3"
                                type="text"
                                placeholder="e.g. no ice, extra napkins"
                                value={note}
                                onChange={e => setNote(e.target.value)}
                            />

                            <div className="alert alert-warning py-2" style={{ fontSize: '12px' }}>
                                💳 Payment is simulated for this project — no real charge is made.
                            </div>

                            <button
                                className="btn w-100 rounded-pill fw-bold py-2"
                                style={{ background: styles.yellow, color: '#222' }}
                                onClick={handlePlaceOrder}
                                disabled={placing}
                            >
                                {placing ? 'Placing order...' : `Place order · $${cart.total.toFixed(2)}`}
                            </button>
                            <Link to="/menu" className="d-block text-center mt-3 text-muted" style={{ fontSize: '13px' }}>
                                ← Continue shopping
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}