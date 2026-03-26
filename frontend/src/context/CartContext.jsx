import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cart')) || []; }
    catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product, quantity = 1) => {
    setCart(prev => {
      const existing = prev.find(i => i.productId === product._id);
      if (existing) {
        return prev.map(i => i.productId === product._id ? { ...i, quantity: i.quantity + quantity } : i);
      }
      return [...prev, {
        productId: product._id,
        name: product.name,
        variety: product.variety,
        weight: product.weight,
        price: product.price,
        gstRate: product.gstRate,
        image: product.image,
        quantity
      }];
    });
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity < 1) return removeFromCart(productId);
    setCart(prev => prev.map(i => i.productId === productId ? { ...i, quantity } : i));
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(i => i.productId !== productId));
  };

  const clearCart = () => setCart([]);

  const totals = cart.reduce((acc, item) => {
    const itemSubtotal = item.price * item.quantity;
    const itemGST = +(itemSubtotal * (item.gstRate || 5) / 100).toFixed(2);
    acc.subtotal += itemSubtotal;
    acc.gst += itemGST;
    acc.total += itemSubtotal + itemGST;
    acc.itemCount += item.quantity;
    return acc;
  }, { subtotal: 0, gst: 0, total: 0, itemCount: 0 });

  return (
    <CartContext.Provider value={{ cart, addToCart, updateQuantity, removeFromCart, clearCart, totals }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
