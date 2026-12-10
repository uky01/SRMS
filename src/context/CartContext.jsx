// 购物车全局状态（React Context）
// 购物车保存在 localStorage，刷新页面不会丢失
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);

const STORAGE_KEY = 'jollibee_cart';

function loadCart() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

export function CartProvider({ children }) {
    const [items, setItems] = useState(loadCart);

    // 购物车变化时同步到 localStorage
    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }, [items]);

    function addItem(menuItem, qty = 1) {
        setItems(prev => {
            const existing = prev.find(i => i.menuId === menuItem.id);
            if (existing) {
                return prev.map(i =>
                    i.menuId === menuItem.id ? { ...i, qty: Math.min(99, i.qty + qty) } : i
                );
            }
            return [...prev, {
                menuId: menuItem.id,
                name: menuItem.name,
                price: Number(menuItem.price),
                image: menuItem.image,
                qty
            }];
        });
    }

    function updateQty(menuId, qty) {
        if (qty < 1) return removeItem(menuId);
        setItems(prev =>
            prev.map(i => (i.menuId === menuId ? { ...i, qty: Math.min(99, qty) } : i))
        );
    }

    function removeItem(menuId) {
        setItems(prev => prev.filter(i => i.menuId !== menuId));
    }

    function clearCart() {
        setItems([]);
    }

    const value = useMemo(() => {
        const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
        const count = items.reduce((sum, i) => sum + i.qty, 0);
        return { items, total, count, addItem, updateQty, removeItem, clearCart };
    }, [items]);

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error('useCart must be used within CartProvider');
    return ctx;
}