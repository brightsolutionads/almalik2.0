import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

// Helper to get or create cart for user
const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ userId }).populate("items.productId");
  if (!cart) {
    cart = new Cart({ userId, items: [] });
    await cart.save();
    cart = await Cart.findOne({ userId }).populate("items.productId");
  }
  return cart;
};

// 1. Get Cart
export const getCart = async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.userId);

    // Clean up items if product was deleted
    let itemsModified = false;
    cart.items = cart.items.filter((item) => {
      if (!item.productId) {
        itemsModified = true;
        return false;
      }
      return true;
    });

    if (itemsModified) {
      await cart.save();
    }

    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 2. Add Item to Cart
export const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const qty = parseInt(quantity, 10);

    if (!productId || qty <= 0) {
      return res.status(400).json({ message: "Invalid product or quantity" });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (product.quantity <= 0) {
      return res.status(400).json({ message: "This item is currently out of stock" });
    }

    const cart = await Cart.findOne({ userId: req.userId });
    const existingCart = cart || new Cart({ userId: req.userId, items: [] });

    const existingItemIndex = existingCart.items.findIndex(
      (item) => item.productId.toString() === productId
    );

    let newQty = qty;
    if (existingItemIndex > -1) {
      newQty = existingCart.items[existingItemIndex].quantity + qty;
    }

    // Check available stock
    if (newQty > product.quantity) {
      return res.status(400).json({
        message: `Only ${product.quantity} units available in stock. Cannot add ${newQty}.`,
      });
    }

    if (existingItemIndex > -1) {
      existingCart.items[existingItemIndex].quantity = newQty;
      existingCart.items[existingItemIndex].price = product.price || 0;
    } else {
      existingCart.items.push({
        productId,
        quantity: qty,
        price: product.price || 0,
      });
    }

    await existingCart.save();
    const updatedCart = await Cart.findOne({ userId: req.userId }).populate("items.productId");
    res.json(updatedCart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 3. Update Item Quantity
export const updateCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;
    const qty = parseInt(quantity, 10);

    if (qty < 1) {
      return res.status(400).json({ message: "Quantity must be at least 1" });
    }

    const cart = await Cart.findOne({ userId: req.userId });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    const item = cart.items.id(itemId);
    if (!item) return res.status(404).json({ message: "Item not found in cart" });

    const product = await Product.findById(item.productId);
    if (!product) {
      cart.items.pull({ _id: itemId });
      await cart.save();
      const updated = await Cart.findOne({ userId: req.userId }).populate("items.productId");
      return res.json(updated);
    }

    if (qty > product.quantity) {
      return res.status(400).json({
        message: `Only ${product.quantity} items available in stock`,
      });
    }

    item.quantity = qty;
    item.price = product.price || 0;
    await cart.save();

    const updated = await Cart.findOne({ userId: req.userId }).populate("items.productId");
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 4. Remove Item from Cart
export const removeCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const cart = await Cart.findOne({ userId: req.userId });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    cart.items.pull({ _id: itemId });
    await cart.save();

    const updated = await Cart.findOne({ userId: req.userId }).populate("items.productId");
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 5. Clear Cart
export const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.userId });
    if (cart) {
      cart.items = [];
      await cart.save();
    }
    res.json({ message: "Cart cleared", items: [] });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 6. Reorder Items from an Existing Order
export const reorderItems = async (req, res) => {
  try {
    const { orderId } = req.params;
    const Order = (await import("../models/Order.js")).default;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    let cart = await Cart.findOne({ userId: req.userId });
    if (!cart) {
      cart = new Cart({ userId: req.userId, items: [] });
    }

    let addedCount = 0;
    for (const item of order.items) {
      const product = await Product.findById(item.productId);
      if (product && product.quantity > 0) {
        const existingIdx = cart.items.findIndex(
          (ci) => ci.productId.toString() === item.productId.toString()
        );
        const qtyToAdd = Math.min(item.quantity, product.quantity);
        if (existingIdx > -1) {
          cart.items[existingIdx].quantity = Math.min(
            cart.items[existingIdx].quantity + qtyToAdd,
            product.quantity
          );
        } else {
          cart.items.push({
            productId: item.productId,
            quantity: qtyToAdd,
            price: product.price || item.price,
          });
        }
        addedCount++;
      }
    }

    await cart.save();
    const updatedCart = await Cart.findOne({ userId: req.userId }).populate("items.productId");

    res.json({
      success: true,
      message: `${addedCount} item(s) from Order ${order.orderNumber} added to your cart!`,
      cart: updatedCart,
    });
  } catch (err) {
    console.error("Reorder error:", err);
    res.status(500).json({ message: err.message || "Failed to reorder items." });
  }
};
