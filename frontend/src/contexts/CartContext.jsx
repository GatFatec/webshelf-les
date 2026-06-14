import { createContext, useContext, useState, useMemo } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);

  const addToCart = (product, qty = 1) => {
    setCart(prev => {
      // ✅ Validação de estoque
      if (product.stock < qty) {
        toast.error(`Apenas ${product.stock} em estoque`);
        return prev;
      }

      const ex = prev.find(x => x.id === product.id);
      const total = (ex ? ex.qty : 0) + qty;
      if (total > 20) { toast.error('Máximo 20 unidades por item (RN0070)'); return prev; }
      if (total > product.stock) {
        toast.error(`Apenas ${product.stock} em estoque`);
        return prev;
      }
      if (ex) return prev.map(x => x.id === product.id ? { ...x, qty: total } : x);
      return [...prev, { ...product, qty }];
    });
    toast.success(`${product.title} adicionado!`);
  };

  const removeFromCart = (id) => setCart(prev => prev.filter(x => x.id !== id));

  const changeQty = (id, delta) => {
    setCart(prev => prev.map(x => {
      if (x.id !== id) return x;
      const nq = x.qty + delta;
      if (nq < 1) return x;
      if (nq > 20) { toast.error('Máximo 20 unidades (RN0070)'); return x; }
      // ✅ Validar contra estoque real
      if (nq > (x.stock || 0)) {
        toast.error(`Apenas ${x.stock || 0} em estoque`);
        return x;
      }
      return { ...x, qty: nq };
    }));
  };

  const clearCart = () => setCart([]);

  const cartCount = useMemo(() => cart.reduce((s, x) => s + x.qty, 0), [cart]);
  const cartTotal = useMemo(() => cart.reduce((s, x) => s + x.price * x.qty, 0), [cart]);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, changeQty, clearCart, cartCount, cartTotal }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
