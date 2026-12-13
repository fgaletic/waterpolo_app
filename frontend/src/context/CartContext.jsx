import { createContext, useState } from 'react';
import PropTypes from 'prop-types';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);

  const addToCart = (productToAdd) => {
    const isSameLine = (item) => item._id === productToAdd._id && item.size === productToAdd.size;
    if (cart.some(isSameLine)) {
      setCart(cart.map((item) =>
        isSameLine(item) ? { ...item, quantity: item.quantity + productToAdd.quantity } : item
      ));
    } else {
      setCart([...cart, productToAdd]);
    }
  };

  const removeFromCart = (productId, size) => {
    setCart(cart.filter(item => !(item._id === productId && item.size === size)));
  };

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart }}>
      {children}
    </CartContext.Provider>
  );
};

CartProvider.propTypes = {
  children: PropTypes.node.isRequired,
};