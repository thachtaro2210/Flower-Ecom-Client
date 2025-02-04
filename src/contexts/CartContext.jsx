import React, { createContext, useReducer, useEffect, useContext } from 'react';

const CartContext = createContext();

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existingIndex = state.items.findIndex(
        item => item.product === action.payload.product
      );

      let newItems;
      if (existingIndex > -1) {
        newItems = [...state.items];
        newItems[existingIndex].qty += action.payload.qty || 1;
      } else {
        newItems = [...state.items, { ...action.payload }];
      }

      return { ...state, items: newItems };
    }

    case 'REMOVE_ITEM': {
      const newItems = state.items.filter(
        item => item.product !== action.payload
      );
      return { ...state, items: newItems };
    }

    case 'UPDATE_QTY': {
      const newItems = state.items.map(item =>
        item.product === action.payload.product
          ? { ...item, qty: Math.max(1, action.payload.qty) }
          : item
      );
      return { ...state, items: newItems };
    }

    case 'CLEAR': {
      return { ...state, items: [] };
    }

    default:
      return state;
  }
};

const getInitialCart = () => {
  try {
    const saved = localStorage.getItem('cartItems');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, { items: getInitialCart() });

  useEffect(() => {
    localStorage.setItem('cartItems', JSON.stringify(state.items));
  }, [state.items]);

  // Derived state calculations
  const subtotal = state.items.reduce((acc, item) => acc + item.price * item.qty, 0);
  const shippingFee = subtotal > 500000 || subtotal === 0 ? 0 : 30000;
  const totalAmount = subtotal + shippingFee;
  const cartCount = state.items.reduce((acc, item) => acc + item.qty, 0);

  const addItem = (item) => dispatch({ type: 'ADD_ITEM', payload: item });
  const removeItem = (id) => dispatch({ type: 'REMOVE_ITEM', payload: id });
  const updateQty = (id, qty) => dispatch({ type: 'UPDATE_QTY', payload: { product: id, qty } });
  const clearCart = () => dispatch({ type: 'CLEAR' });

  return (
    <CartContext.Provider
      value={{
        items: state.items,
        subtotal,
        shippingFee,
        totalAmount,
        cartCount,
        addItem,
        removeItem,
        updateQty,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
