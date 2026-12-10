// 菜单页面：从后端 API 加载菜品，支持按类别 / 关键词 / 价格 / 饮食限制筛选
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api.js';
import { useCart } from '../context/CartContext.jsx';

const CATEGORIES = [
    { key: '', label: 'All' },
    { key: 'deal', label: 'Deals' },
    { key: 'main', label: 'Mains' },
    { key: 'side', label: 'Sides' },
    { key: 'appetizer', label: 'Appetizers' },
    { key: 'dessert', label: 'Desserts' },
    { key: 'drink', label: 'Drinks' },
];

const DIETS = [
    { key: '', label: 'Any dietary' },
    { key: 'vegetarian', label: 'Vegetarian' },
    { key: 'vegan', label: 'Vegan' },
];

const styles = {
    red: '#C92B39',
    yellow: '#FFC72C',
    chip: (active) => ({
        padding: '8px 18px',
        borderRadius: '20px',
        border: active ? 'none' : '1px solid #ccc',
        background: active ? '#C92B39' : '#fff',
        color: active ? '#fff' : '#333',
        fontSize: '14px',
        fontWeight: 600,
        cursor: 'pointer',
        whiteSpace: 'nowrap'
    })
};

export default function MenuPage() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [category, setCategory] = useState('');
    const [search, setSearch] = useState('');
    const [diet, setDiet] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [sort, setSort] = useState('popular');
    const [addedId, setAddedId] = useState(null);
    const cart = useCart();

    const loadMenu = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const params = new URLSearchParams();
            if (category) params.set('category', category);
            if (search.trim()) params.set('search', search.trim());
            if (diet) params.set('diet', diet);
            if (maxPrice) params.set('maxPrice', maxPrice);
            if (sort) params.set('sort', sort);

            const data = await apiFetch(`/menu?${params.toString()}`);
            setItems(data.items);
        } catch (err) {
            setError(err.message || 'Failed to load the menu');
        } finally {
            setLoading(false);
        }
    }, [category, search, diet, maxPrice, sort]);

    useEffect(() => {
        // 关键词输入防抖 400ms
        const t = setTimeout(loadMenu, 400);
        return () => clearTimeout(t);
    }, [loadMenu]);

    function handleAdd(item) {
        cart.addItem(item);
        setAddedId(item.id);
        setTimeout(() => setAddedId(null), 1200);
    }

    return (
        <div className="container-fluid" style={{ background: '#F7F3EE', minHeight: '100vh' }}>
            <div className="container py-4" style={{ maxWidth: '1100px' }}>
                {/* 标题 */}
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                    <div>
                        <h2 className="fw-bold mb-1" style={{ color: styles.red }}>Our Menu</h2>
                        <p className="text-muted mb-0" style={{ fontSize: '14px' }}>
                            Freshly made, served with Jollibee love 🐝
                        </p>
                    </div>
                    <Link to="/" className="text-decoration-none fw-semibold" style={{ color: styles.red }}>
                        ← Back to home
                    </Link>
                </div>

                {/* 筛选栏 */}
                <div className="bg-white rounded-4 p-3 mb-4 shadow-sm">
                    <div className="d-flex gap-2 flex-wrap mb-3">
                        {CATEGORIES.map(c => (
                            <button
                                key={c.key}
                                style={styles.chip(category === c.key)}
                                onClick={() => setCategory(c.key)}
                            >
                                {c.label}
                            </button>
                        ))}
                    </div>
                    <div className="row g-2">
                        <div className="col-12 col-md-5">
                            <input
                                className="form-control"
                                type="text"
                                placeholder="Search menu... (e.g. chicken, spaghetti)"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                        <div className="col-6 col-md-3">
                            <select className="form-select" value={diet} onChange={e => setDiet(e.target.value)}>
                                {DIETS.map(d => <option key={d.key} value={d.key}>{d.label}</option>)}
                            </select>
                        </div>
                        <div className="col-6 col-md-2">
                            <select className="form-select" value={maxPrice} onChange={e => setMaxPrice(e.target.value)}>
                                <option value="">Any price</option>
                                <option value="2">Under $2</option>
                                <option value="3">Under $3</option>
                                <option value="5">Under $5</option>
                                <option value="10">Under $10</option>
                            </select>
                        </div>
                        <div className="col-12 col-md-2">
                            <select className="form-select" value={sort} onChange={e => setSort(e.target.value)}>
                                <option value="popular">Most popular</option>
                                <option value="priceAsc">Price: low to high</option>
                                <option value="priceDesc">Price: high to low</option>
                                <option value="name">Name A-Z</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* 菜品网格 */}
                {loading && <div className="text-center py-5"><div className="spinner-border" style={{ color: styles.red }} /></div>}

                {error && (
                    <div className="alert alert-danger">
                        {error} — is the backend server running on port 8000?
                    </div>
                )}

                {!loading && !error && items.length === 0 && (
                    <div className="text-center py-5 text-muted">
                        <p className="fs-5">No items match your filters.</p>
                        <p>Try clearing the search or choosing another category.</p>
                    </div>
                )}

                {!loading && !error && (
                    <div className="row g-3">
                        {items.map(item => (
                            <div className="col-12 col-sm-6 col-lg-4" key={item.id}>
                                <div className="bg-white rounded-4 shadow-sm h-100 d-flex flex-column overflow-hidden">
                                    <div style={{ background: '#FFF6E0', height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <img
                                            src={item.image || '/slices/06_menu/S19_menu-chickenjoy-fried-chicken.png'}
                                            alt={item.name}
                                            style={{ maxHeight: '140px', objectFit: 'contain' }}
                                            onError={e => { e.target.style.display = 'none'; }}
                                        />
                                    </div>
                                    <div className="p-3 d-flex flex-column flex-grow-1">
                                        <div className="d-flex justify-content-between align-items-start gap-2">
                                            <h6 className="fw-bold mb-1">{item.name}</h6>
                                            {item.is_featured === 1 && (
                                                <span className="badge" style={{ background: styles.yellow, color: '#222' }}>★ Featured</span>
                                            )}
                                        </div>
                                        <p className="text-muted mb-2" style={{ fontSize: '13px', flexGrow: 1 }}>
                                            {item.description}
                                        </p>
                                        {item.dietary && (
                                            <div className="mb-2">
                                                <span className="badge bg-light text-dark border">{item.dietary}</span>
                                            </div>
                                        )}
                                        <div className="mt-auto d-flex justify-content-between align-items-center">
                                            <span className="fw-bold" style={{ color: styles.red, fontSize: '18px' }}>
                                                ${Number(item.price).toFixed(2)}
                                            </span>
                                            <button
                                                className="btn btn-sm rounded-pill px-3 fw-bold"
                                                style={{
                                                    background: addedId === item.id ? '#299B72' : styles.yellow,
                                                    color: '#222'
                                                }}
                                                onClick={() => handleAdd(item)}
                                            >
                                                {addedId === item.id ? '✓ Added' : 'Add to cart'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}