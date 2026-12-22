import React, { createContext, useContext, useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);
const GUEST_CART_KEY = "guestCart";

const readGuestCart = () => {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    const items = raw ? JSON.parse(raw) : [];
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
};

const writeGuestCart = (items) => {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
};

export const CartProvider = ({ children }) => {
  const { token } = useAuth();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Fetch cart from database if logged in, otherwise load guest cart from localStorage
  const fetchCart = async () => {
    if (!token) {
      const guestItems = readGuestCart();
      setCart({ items: guestItems });
      return;
    }
    try {
      setLoading(true);
      const res = await fetch("/api/cart", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setCart(data);
      } else {
        setCart(null);
      }
    } catch (err) {
      console.error("Cart fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [token]);

  // Add Item (supports both logged-in users and guests)
  const addToCart = async (productId, quantity = 1) => {
    if (!token) {
      try {
        const res = await fetch(`/api/products/${productId}`);
        if (!res.ok) throw new Error("Failed to load product details");
        const prod = await res.json();

        const maxStock = Number(prod.quantity || 0);
        if (maxStock <= 0) {
          toast.error("This product is currently out of stock");
          return false;
        }

        const guestItems = readGuestCart();
        const existingIdx = guestItems.findIndex(
          (item) => (item.productId?._id || item.productId) === productId
        );

        let updatedItems;
        if (existingIdx > -1) {
          const existing = guestItems[existingIdx];
          const newQty = Math.min(maxStock, (existing.quantity || 0) + quantity);
          updatedItems = guestItems.map((item, idx) =>
            idx === existingIdx
              ? {
                  ...item,
                  quantity: newQty,
                  price: prod.price || item.price || 0,
                  productId: prod,
                }
              : item
          );
        } else {
          const clampedQty = Math.min(maxStock, Math.max(1, quantity));
          updatedItems = [
            ...guestItems,
            {
              _id: `guest_${productId}`,
              productId: prod,
              quantity: clampedQty,
              price: prod.price || 0,
            },
          ];
        }

        writeGuestCart(updatedItems);
        setCart({ items: updatedItems });
        toast.success("Added to cart!");
        setIsDrawerOpen(true);
        return true;
      } catch (err) {
        toast.error(err.message || "Failed to add to cart");
        return false;
      }
    }

    try {
      const res = await fetch("/api/cart/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId, quantity }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to add to cart");

      setCart(data);
      toast.success("Added to cart!");
      setIsDrawerOpen(true);
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    }
  };

  // Update Item Quantity
  const updateQuantity = async (itemId, quantity) => {
    if (quantity < 1) return;

    if (!token) {
      const guestItems = readGuestCart();
      const updatedItems = guestItems.map((item) => {
        if (item._id !== itemId) return item;
        const maxStock = Number(item.productId?.quantity || quantity);
        return {
          ...item,
          quantity: Math.min(maxStock, Math.max(1, quantity)),
        };
      });
      writeGuestCart(updatedItems);
      setCart({ items: updatedItems });
      return;
    }

    try {
      const res = await fetch(`/api/cart/item/${itemId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ quantity }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update quantity");

      setCart(data);
    } catch (err) {
      toast.error(err.message);
    }
  };

  // Remove Item
  const removeItem = async (itemId) => {
    if (!token) {
      const guestItems = readGuestCart();
      const updatedItems = guestItems.filter((item) => item._id !== itemId);
      writeGuestCart(updatedItems);
      setCart({ items: updatedItems });
      toast.success("Item removed from cart");
      return;
    }

    try {
      const res = await fetch(`/api/cart/item/${itemId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to remove item");

      setCart(data);
      toast.success("Item removed from cart");
    } catch (err) {
      toast.error(err.message);
    }
  };

  // Clear Cart
  const clearCart = async ({ silent = false } = {}) => {
    if (!token) {
      localStorage.removeItem(GUEST_CART_KEY);
      setCart({ items: [] });
      if (!silent) toast.success("Cart cleared");
      return;
    }

    try {
      const res = await fetch("/api/cart/clear", {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        setCart((prev) => (prev ? { ...prev, items: [] } : null));
        if (!silent) toast.success("Cart cleared");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const cartItems = cart?.items || [];
  const cartCount = cartItems.reduce((acc, item) => acc + (item.quantity || 0), 0);
  const cartSubtotal = cartItems.reduce(
    (acc, item) => acc + (item.price || 0) * (item.quantity || 0),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        cartItems,
        cartCount,
        cartSubtotal,
        loading,
        isDrawerOpen,
        setIsDrawerOpen,
        fetchCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
