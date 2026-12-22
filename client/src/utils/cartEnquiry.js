export const buildCartWhatsAppUrl = ({
  cartItems = [],
  cartSubtotal = 0,
  config = {},
  getWhatsAppLink,
  user = null,
}) => {
  const lines = cartItems.map((item, idx) => {
    const prod = item.productId || {};
    const qty = Number(item.quantity) || 1;
    const unitPrice = Number(item.price) || 0;
    const lineTotal = unitPrice * qty;
    const pricePart =
      unitPrice > 0
        ? `AED ${unitPrice.toLocaleString()} x ${qty} = AED ${lineTotal.toLocaleString()}`
        : `Qty: ${qty} (Price on Request)`;
    return `${idx + 1}. *${prod.productName || "Product"}*${
      prod.brand ? ` (${prod.brand})` : ""
    } — ${pricePart}`;
  });

  const customerBlock = user
    ? `\n\nCustomer: ${user.fullName || user.name || "Customer"}${
        user.phone ? `\nPhone: ${user.phone}` : ""
      }${user.email ? `\nEmail: ${user.email}` : ""}`
    : "";

  const text = `Hello! Cart Enquiry 🛒\n\n*Items in Cart (${cartItems.length}):*\n${lines.join(
    "\n"
  )}\n\n*Estimated Subtotal:* AED ${Number(cartSubtotal || 0).toLocaleString()}${customerBlock}`;

  const target = config?.whatsappWidgetNumber || config?.whatsapp || "";
  if (getWhatsAppLink) {
    return getWhatsAppLink(text, target);
  }
  const cleanPhone = String(target).replace(/[^0-9]/g, "");
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
};

export const sendCartEmailEnquiry = async ({
  name,
  email,
  phone,
  message = "",
  cartItems = [],
  cartSubtotal = 0,
}) => {
  const itemsPayload = cartItems.map((item) => {
    const prod = item.productId || {};
    return {
      productId: prod._id,
      productName: prod.productName || "Product",
      brand: prod.brand || "",
      quantity: Number(item.quantity) || 1,
      price: Number(item.price) || 0,
    };
  });

  const res = await fetch("/api/contact/send-email", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name,
      email,
      phone,
      message,
      enquiryType: "Cart Enquiry",
      items: itemsPayload,
      subtotal: cartSubtotal,
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to send enquiry email");
  }
  return data;
};
