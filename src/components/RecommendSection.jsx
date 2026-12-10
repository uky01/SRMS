// 首页 AI 推荐区：展示后端 /api/ai/recommendations 的结果
// 登录顾客显示个性化推荐（基于历史订单），未登录显示热门 + 精选
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api.js';
import { useCart } from '../context/CartContext.jsx';

const styles = {
    red: '#C92B39',
    yellow: '#FFC72C'
};

function ItemCard({ item, onAdd, added }) {
    return (
        <div className="col-6 col-md-3">
            <div className="bg-white rounded-4 shadow-sm h-100 d-flex flex-column overflow-hidden">
                <div style={{ background: '#FFF6E0', height: '110px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <img
                        src={item.image || '/slices/06_menu/S19_menu-chickenjoy-fried-chicken.png'}
                        alt={item.name}
                        style={{ maxHeight: '95px', objectFit: 'contain' }}
                        onError={e => { e.target.style.display = 'none'; }}
                    />
                </div>
                <div className="p-2 d-flex flex-column flex-grow-1">
                    <div className="fw-semibold" style={{ fontSize: '13px', lineHeight: 1.2 }}>{item.name}</div>
                    <div className="mt-auto d-flex justify-content-between align-items-center pt-1">
                        <span className="fw-bold" style={{ color: styles.red, fontSize: '14px' }}>
                            ${Number(item.price).toFixed(2)}
                        </span>
                        <button className="btn btn-sm rounded-pill px-2 fw-bold"
                            style={{ background: added ? '#299B72' : styles.yellow, color: '#222', fontSize: '12px' }}
                            onClick={() => onAdd(item)}>
                            {added ? '✓' : '+'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function RecommendSection() {
    const [recs, setRecs] = useState(null);
    const [addedId, setAddedId] = useState(null);
    const cart = useCart();

    useEffect(() => {
        apiFetch('/ai/recommendations')
            .then(setRecs)
            .catch(() => setRecs(null)); // 后端未启动时静默隐藏
    }, []);

    if (!recs) return null;

    function handleAdd(item) {
        cart.addItem(item);
        setAddedId(item.id);
        setTimeout(() => setAddedId(null), 1200);
    }

    const sections = [
        { title: '⭐ Featured', items: recs.featured },
        { title: `🔥 ${recs.personal.length ? 'For you — ' + recs.reason : 'Popular right now'}`, items: recs.personal.length ? recs.personal : recs.popular },
        { title: '💸 Budget picks', items: recs.budget },
    ];

    return (
        <div className="container-fluid py-5" id="recommendations" style={{ background: '#FFF9EC' }}>
            <div className="container" style={{ maxWidth: '1100px' }}>
                <div className="d-flex justify-content-between align-items-end mb-4 flex-wrap gap-2">
                    <div>
                        <h3 className="fw-bold mb-1" style={{ color: styles.red }}>
                            Recommended for you
                        </h3>
                        <p className="text-muted mb-0" style={{ fontSize: '14px' }}>
                            Smart picks from our AI assistant{recs.personal.length ? ' based on your order history' : ''}
                        </p>
                    </div>
                    <Link to="/menu" className="btn btn-sm rounded-pill px-3 fw-bold"
                        style={{ background: styles.red, color: '#fff' }}>
                        See full menu
                    </Link>
                </div>

                <div className="row g-3">
                    {sections.flatMap(sec =>
                        sec.items.slice(0, 4).map(item => (
                            <ItemCard key={`${sec.title}-${item.id}`} item={item}
                                onAdd={handleAdd} added={addedId === item.id} />
                        ))
                    ).slice(0, 8)}
                </div>
            </div>
        </div>
    );
}