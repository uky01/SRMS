// 预订页面：日期/时间/人数/类型（普通 / 生日会 / 企业聚会）
// 实时显示可用桌数；成功后显示确认信息（模拟通知）
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api.js';

const TYPES = [
    { key: 'regular', label: 'Regular dining' },
    { key: 'birthday', label: '🎂 Birthday party (5+ guests)' },
    { key: 'corporate', label: '💼 Corporate event (5+ guests)' },
];

// 生成 10:00 - 21:30 每半小时的时间选项
const TIME_SLOTS = [];
for (let m = 10 * 60; m <= 21 * 60 + 30; m += 30) {
    const h = String(Math.floor(m / 60)).padStart(2, '0');
    const mm = String(m % 60).padStart(2, '0');
    TIME_SLOTS.push(`${h}:${mm}`);
}

const styles = {
    red: '#C92B39',
    yellow: '#FFC72C'
};

function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function Reserve() {
    const [form, setForm] = useState({
        date: todayStr(),
        time: '12:00',
        partySize: 2,
        type: 'regular',
        notes: ''
    });
    const [availability, setAvailability] = useState(null);
    const [availabilityLoading, setAvailabilityLoading] = useState(false);
    const [reservations, setReservations] = useState([]);
    const [loadingList, setLoadingList] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [confirmation, setConfirmation] = useState(null);

    function set(field, value) {
        setForm(prev => ({ ...prev, [field]: value }));
    }

    // 查询可用桌数（日期/时间变化时）
    useEffect(() => {
        if (!form.date || !form.time) return;
        let cancelled = false;
        setAvailabilityLoading(true);
        apiFetch(`/reservations/availability?date=${form.date}&time=${form.time}`)
            .then(data => { if (!cancelled) setAvailability(data); })
            .catch(() => { if (!cancelled) setAvailability(null); })
            .finally(() => { if (!cancelled) setAvailabilityLoading(false); });
        return () => { cancelled = true; };
    }, [form.date, form.time]);

    // 我的预订列表
    async function loadReservations() {
        try {
            const data = await apiFetch('/reservations');
            setReservations(data.reservations);
        } catch {
            // 未登录时静默处理
        } finally {
            setLoadingList(false);
        }
    }

    useEffect(() => { loadReservations(); }, []);

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        setConfirmation(null);
        setSubmitting(true);
        try {
            const data = await apiFetch('/reservations', {
                method: 'POST',
                body: JSON.stringify({
                    date: form.date,
                    time: form.time,
                    partySize: Number(form.partySize),
                    type: form.type,
                    notes: form.notes
                })
            });
            setConfirmation(data);
            loadReservations();
        } catch (err) {
            setError(err.message || 'Failed to create reservation');
        } finally {
            setSubmitting(false);
        }
    }

    async function handleCancel(id) {
        if (!window.confirm('Cancel this reservation?')) return;
        try {
            await apiFetch(`/reservations/${id}/cancel`, { method: 'POST' });
            loadReservations();
        } catch (err) {
            alert(err.message);
        }
    }

    const eventMode = form.type !== 'regular';

    return (
        <div className="container-fluid" style={{ background: '#F7F3EE', minHeight: '100vh' }}>
            <div className="container py-4" style={{ maxWidth: '800px' }}>
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                    <div>
                        <h2 className="fw-bold mb-1" style={{ color: styles.red }}>Reserve a Table</h2>
                        <p className="text-muted mb-0" style={{ fontSize: '14px' }}>
                            Dine in with the family — or book a birthday or corporate party!
                        </p>
                    </div>
                    <Link to="/" className="text-decoration-none fw-semibold" style={{ color: styles.red }}>
                        ← Back to home
                    </Link>
                </div>

                <div className="row g-4">
                    {/* 左：预订表单 */}
                    <div className="col-12 col-md-7">
                        <div className="bg-white rounded-4 shadow-sm p-4">
                            {confirmation ? (
                                <div className="text-center py-4">
                                    <div style={{ fontSize: '48px' }}>🎉</div>
                                    <h5 className="fw-bold mt-2">Reservation confirmed!</h5>
                                    <p className="text-muted">
                                        Table <strong>{confirmation.reservation.tableNo}</strong> ·{' '}
                                        {confirmation.reservation.date} at {confirmation.reservation.time} ·{' '}
                                        {confirmation.reservation.partySize} guest(s)
                                    </p>
                                    <div className="alert alert-success py-2" style={{ fontSize: '13px' }}>
                                        A confirmation has been sent (simulated in this demo).
                                    </div>
                                    <button
                                        className="btn rounded-pill px-4 fw-bold"
                                        style={{ background: styles.yellow, color: '#222' }}
                                        onClick={() => setConfirmation(null)}
                                    >
                                        Book another table
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit}>
                                    {error && <div className="alert alert-danger py-2" style={{ fontSize: '14px' }}>{error}</div>}

                                    <div className="row g-3">
                                        <div className="col-12 col-sm-6">
                                            <label className="form-label fw-semibold" style={{ fontSize: '13px' }}>Date</label>
                                            <input
                                                className="form-control" type="date" required
                                                min={todayStr()}
                                                value={form.date}
                                                onChange={e => set('date', e.target.value)}
                                            />
                                        </div>
                                        <div className="col-12 col-sm-6">
                                            <label className="form-label fw-semibold" style={{ fontSize: '13px' }}>Time</label>
                                            <select className="form-select" value={form.time} onChange={e => set('time', e.target.value)}>
                                                {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
                                            </select>
                                        </div>
                                        <div className="col-12 col-sm-6">
                                            <label className="form-label fw-semibold" style={{ fontSize: '13px' }}>Party size</label>
                                            <input
                                                className="form-control" type="number" required
                                                min="1" max="20"
                                                value={form.partySize}
                                                onChange={e => set('partySize', e.target.value)}
                                            />
                                        </div>
                                        <div className="col-12 col-sm-6">
                                            <label className="form-label fw-semibold" style={{ fontSize: '13px' }}>Occasion</label>
                                            <select className="form-select" value={form.type} onChange={e => set('type', e.target.value)}>
                                                {TYPES.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
                                            </select>
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-semibold" style={{ fontSize: '13px' }}>
                                                {eventMode ? 'Special requests (cake, decorations, AV setup...)' : 'Notes (optional)'}
                                            </label>
                                            <textarea
                                                className="form-control" rows="2"
                                                value={form.notes}
                                                onChange={e => set('notes', e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    {/* 可用桌数提示 */}
                                    <div className="mt-3" style={{ fontSize: '14px' }}>
                                        {availabilityLoading && <span className="text-muted">Checking availability...</span>}
                                        {availability && !availabilityLoading && (
                                            availability.available > 0 ? (
                                                <span className="text-success fw-semibold">
                                                    ✓ {availability.available} of {availability.totalTables} tables available for this slot
                                                </span>
                                            ) : (
                                                <span className="text-danger fw-semibold">
                                                    ✕ Fully booked for this slot — please try another time
                                                </span>
                                            )
                                        )}
                                    </div>

                                    <button
                                        className="btn w-100 rounded-pill fw-bold py-2 mt-3"
                                        style={{ background: styles.yellow, color: '#222' }}
                                        disabled={submitting || (availability ? availability.available === 0 : false)}
                                    >
                                        {submitting ? 'Booking...' : 'Reserve now'}
                                    </button>
                                    <p className="text-muted text-center mt-2 mb-0" style={{ fontSize: '12px' }}>
                                        You need to be signed in as a customer to book.
                                    </p>
                                </form>
                            )}
                        </div>
                    </div>

                    {/* 右：我的预订 */}
                    <div className="col-12 col-md-5">
                        <div className="bg-white rounded-4 shadow-sm p-3">
                            <h6 className="fw-bold mb-3">My reservations</h6>
                            {loadingList && <div className="text-muted" style={{ fontSize: '13px' }}>Loading...</div>}
                            {!loadingList && reservations.length === 0 && (
                                <p className="text-muted mb-0" style={{ fontSize: '13px' }}>
                                    No reservations yet. Book your first table!
                                </p>
                            )}
                            {reservations.map(r => (
                                <div key={r.id} className="border-bottom py-2">
                                    <div className="d-flex justify-content-between align-items-center">
                                        <div>
                                            <div className="fw-semibold" style={{ fontSize: '14px' }}>
                                                Table {r.table_no} · {r.res_date} {String(r.res_time).slice(0, 5)}
                                            </div>
                                            <div className="text-muted" style={{ fontSize: '12px' }}>
                                                {r.party_size} guest(s) · {r.type}
                                                {r.status === 'cancelled' && ' · cancelled'}
                                            </div>
                                        </div>
                                        {r.status !== 'cancelled' && (
                                            <button className="btn btn-sm btn-outline-danger" onClick={() => handleCancel(r.id)}>
                                                Cancel
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}