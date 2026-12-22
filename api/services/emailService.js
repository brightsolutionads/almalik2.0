import nodemailer from "nodemailer";
import SiteConfig from "../models/SiteConfig.js";

// Helper to get SMTP transporter & dynamic from/support addresses from SiteConfig
export const getSmtpConfigAndTransporter = async () => {
  let config = null;
  try {
    config = await SiteConfig.findOne();
  } catch (e) {}

  const host = config?.smtp?.host || process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(config?.smtp?.port) || Number(process.env.SMTP_PORT) || 587;
  const secure = config?.smtp?.secure !== undefined ? config.smtp.secure : (port === 465);
  const user = config?.smtp?.user || process.env.EMAIL_USER;
  const pass = config?.smtp?.pass || process.env.EMAIL_PASS;
  const fromName = config?.smtp?.fromName || "Al Malik Group";
  const fromEmail = config?.smtp?.fromEmail || user || process.env.EMAIL_USER || "noreply@almalik.ae";
  const supportEmail = config?.supportEmail || config?.email || "support@almalik.ae";

  if (!user || !pass) {
    console.warn("⚠️ Warning: SMTP credentials not set in Admin Site Config or .env. Emails will not be dispatched.");
    return {
      transporter: null,
      fromCustomer: `"${fromName}" <${fromEmail}>`,
      fromAdmin: `"${fromName} Store" <${fromEmail}>`,
      supportEmail,
    };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
    tls: { rejectUnauthorized: false },
  });

  return {
    transporter,
    fromCustomer: `"${fromName}" <${fromEmail}>`,
    fromAdmin: `"${fromName} Store" <${fromEmail}>`,
    supportEmail,
  };
};

// Base HTML layout template
const emailWrapper = ({ title, subtitle, badgeText, badgeColor = "#364f85", bodyContent, supportEmail = "support@almalik.ae" }) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f1f5f9;padding:40px 15px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,0.06);border:1px solid #e2e8f0;">
          
          <!-- Header Banner -->
          <tr>
            <td style="background:linear-gradient(135deg, #1e293b 0%, #0f172a 100%);padding:40px 36px 32px;text-align:center;">
              <p style="margin:0 0 6px;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#94a3b8;font-weight:700;">
                Al Malik Group • UAE
              </p>
              <h1 style="margin:0;font-size:24px;font-weight:800;color:#ffffff;letter-spacing:-0.5px;">
                ${title}
              </h1>
              ${subtitle ? `<p style="margin:8px 0 0;font-size:13px;color:#cbd5e1;">${subtitle}</p>` : ""}
              ${badgeText ? `
                <div style="margin-top:14px;">
                  <span style="display:inline-block;padding:6px 18px;border-radius:30px;background:${badgeColor};color:#ffffff;font-size:12px;font-weight:700;letter-spacing:0.5px;">
                    ${badgeText}
                  </span>
                </div>
              ` : ""}
            </td>
          </tr>

          <!-- Body Content -->
          <tr>
            <td style="padding:36px 36px 28px;">
              ${bodyContent}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f8fafc;padding:24px 36px;border-top:1px solid #e2e8f0;text-align:center;">
              <p style="margin:0;font-size:12px;font-weight:600;color:#475569;">
                Al Malik Stationery & Office Supplies Trading L.L.C
              </p>
              <p style="margin:4px 0 0;font-size:11px;color:#94a3b8;">
                United Arab Emirates • TRN: 100234891200003 • ${supportEmail}
              </p>
              <p style="margin:8px 0 0;font-size:10px;color:#cbd5e1;">
                © ${new Date().getFullYear()} Al Malik Group. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

// ── 1. SEND BRANDED RECEIPT TO CUSTOMER UPON ORDER PLACED ──
export const sendCustomerOrderReceipt = async (order) => {
  try {
    const { transporter, fromCustomer, supportEmail } = await getSmtpConfigAndTransporter();
    if (!transporter) return;

    const itemsHtml = order.items
      .map(
        (item) => `
        <tr>
          <td style="padding:12px 14px;border-bottom:1px solid #f1f5f9;font-size:13px;color:#1e293b;font-weight:600;">
            ${item.productName}
            ${item.brand ? `<br/><span style="font-size:11px;color:#64748b;font-weight:normal;">Brand: ${item.brand}</span>` : ""}
          </td>
          <td style="padding:12px 14px;border-bottom:1px solid #f1f5f9;font-size:13px;color:#475569;text-align:center;">
            ${item.quantity}
          </td>
          <td style="padding:12px 14px;border-bottom:1px solid #f1f5f9;font-size:13px;color:#1e293b;text-align:right;font-weight:700;">
            AED ${Number(item.total).toFixed(2)}
          </td>
        </tr>
      `
      )
      .join("");

    const bodyContent = `
      <div style="margin-bottom:24px;">
        <p style="margin:0;font-size:15px;color:#1e293b;font-weight:600;">
          Dear ${order.customer?.fullName || "Valued Customer"},
        </p>
        <p style="margin:8px 0 0;font-size:13px;color:#475569;line-height:1.6;">
          Thank you for choosing Al Malik Group! We have received your order <strong>${order.orderNumber}</strong>. Your items are being prepared for dispatch across the UAE.
        </p>
      </div>

      <!-- Order & Shipping Summary Grid -->
      <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;margin-bottom:24px;overflow:hidden;">
        <tr>
          <td style="padding:16px 20px;vertical-align:top;width:50%;border-right:1px solid #e2e8f0;">
            <p style="margin:0 0 4px;font-size:11px;font-weight:700;text-transform:uppercase;color:#94a3b8;letter-spacing:1px;">
              Delivery Address
            </p>
            <p style="margin:0;font-size:13px;font-weight:700;color:#1e293b;">
              ${order.shippingAddress?.fullName}
            </p>
            <p style="margin:2px 0 0;font-size:12px;color:#64748b;line-height:1.5;">
              ${order.shippingAddress?.buildingName ? `${order.shippingAddress.buildingName}, ` : ""}
              ${order.shippingAddress?.flatNo ? `Flat ${order.shippingAddress.flatNo}, ` : ""}
              ${order.shippingAddress?.area}<br/>
              <strong>${order.shippingAddress?.emirate}, UAE</strong>
            </p>
            <p style="margin:4px 0 0;font-size:12px;color:#64748b;">
              Phone: ${order.shippingAddress?.phone}
            </p>
          </td>

          <td style="padding:16px 20px;vertical-align:top;width:50%;">
            <p style="margin:0 0 4px;font-size:11px;font-weight:700;text-transform:uppercase;color:#94a3b8;letter-spacing:1px;">
              Order Details
            </p>
            <p style="margin:0;font-size:12px;color:#64748b;">
              Order #: <strong style="color:#1e293b;">${order.orderNumber}</strong>
            </p>
            <p style="margin:4px 0 0;font-size:12px;color:#64748b;">
              Date: <strong style="color:#1e293b;">${new Date(order.createdAt).toLocaleDateString("en-AE", { year: "numeric", month: "short", day: "numeric" })}</strong>
            </p>
            <p style="margin:4px 0 0;font-size:12px;color:#64748b;">
              Payment: <strong style="color:#059669;">Card (Paid)</strong>
            </p>
            <p style="margin:4px 0 0;font-size:12px;color:#64748b;">
              Estimated Delivery: <strong style="color:#1e293b;">1 – 2 Business Days</strong>
            </p>
          </td>
        </tr>
      </table>

      <!-- Items Table -->
      <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;margin-bottom:24px;">
        <tr style="background:#f1f5f9;">
          <th style="padding:10px 14px;text-align:left;font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;">Item</th>
          <th style="padding:10px 14px;text-align:center;font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;">Qty</th>
          <th style="padding:10px 14px;text-align:right;font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;">Total</th>
        </tr>
        ${itemsHtml}
      </table>

      <!-- Financial Calculation -->
      <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
        <tr>
          <td align="right">
            <table width="260" cellpadding="0" cellspacing="0">
              <tr>
                <td style="padding:4px 0;font-size:12px;color:#64748b;">Subtotal:</td>
                <td style="padding:4px 0;font-size:12px;color:#1e293b;font-weight:600;text-align:right;">AED ${Number(order.pricing?.subtotal).toFixed(2)}</td>
              </tr>
              <tr>
                <td style="padding:4px 0;font-size:12px;color:#64748b;">Shipping (${order.shippingAddress?.emirate}):</td>
                <td style="padding:4px 0;font-size:12px;color:${order.pricing?.shippingFee === 0 ? "#059669" : "#1e293b"};font-weight:600;text-align:right;">
                  ${order.pricing?.shippingFee === 0 ? "FREE" : `AED ${Number(order.pricing?.shippingFee).toFixed(2)}`}
                </td>
              </tr>
              <tr>
                <td style="padding:4px 0;font-size:12px;color:#64748b;">5% UAE VAT:</td>
                <td style="padding:4px 0;font-size:12px;color:#1e293b;font-weight:600;text-align:right;">AED ${Number(order.pricing?.vat).toFixed(2)}</td>
              </tr>
              <tr>
                <td style="padding:10px 0 0;font-size:14px;color:#0f172a;font-weight:800;border-top:1px solid #cbd5e1;">Grand Total:</td>
                <td style="padding:10px 0 0;font-size:18px;color:#0f172a;font-weight:800;text-align:right;border-top:1px solid #cbd5e1;">
                  AED ${Number(order.pricing?.grandTotal).toFixed(2)}
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>

      <!-- Track Button -->
      <div style="text-align:center;margin-top:10px;">
        <a href="https://almalikgroup.com/my-orders/${order._id}" target="_blank"
          style="display:inline-block;padding:14px 32px;background:#364f85;color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;border-radius:12px;box-shadow:0 4px 14px rgba(54,79,133,0.3);">
          View Official Order Invoice & Track →
        </a>
      </div>
    `;

    const html = emailWrapper({
      title: "Order Confirmation",
      subtitle: `Official Tax Invoice & Receipt for #${order.orderNumber}`,
      badgeText: "Order Placed Successfully",
      badgeColor: "#059669",
      bodyContent,
      supportEmail,
    });

    await transporter.sendMail({
      from: fromCustomer,
      to: order.customer.email,
      subject: `🛒 Order Confirmation — ${order.orderNumber} | Al Malik Group`,
      html,
    });

    console.log(`✅ Order receipt email dispatched to customer: ${order.customer.email}`);
  } catch (err) {
    console.error("Error sending customer order receipt:", err);
  }
};

// ── 2. INSTANT EMAIL ALERT TO AL MALIK SALES TEAM ──
export const sendAdminOrderAlert = async (order) => {
  try {
    const { transporter, fromAdmin, supportEmail } = await getSmtpConfigAndTransporter();
    if (!transporter) return;

    const adminRecipient = process.env.ADMIN_EMAIL || process.env.EMAIL_USER || supportEmail;

    const itemsSummary = order.items
      .map((it) => `• ${it.productName} (Qty: ${it.quantity}) — AED ${it.total.toFixed(2)}`)
      .join("<br/>");

    const bodyContent = `
      <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:16px 20px;margin-bottom:20px;">
        <p style="margin:0;font-size:14px;color:#1e3a8a;font-weight:700;">
          🚨 A new customer order has been placed on the website!
        </p>
        <p style="margin:6px 0 0;font-size:12px;color:#3b82f6;">
          Please review the order details and prepare fulfillment from the warehouse.
        </p>
      </div>

      <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;margin-bottom:20px;font-size:13px;">
        <tr>
          <td style="padding:12px 18px;font-weight:bold;color:#475569;width:35%;border-bottom:1px solid #e2e8f0;">Order Number:</td>
          <td style="padding:12px 18px;color:#0f172a;font-weight:bold;font-family:monospace;border-bottom:1px solid #e2e8f0;">${order.orderNumber}</td>
        </tr>
        <tr>
          <td style="padding:12px 18px;font-weight:bold;color:#475569;border-bottom:1px solid #e2e8f0;">Customer Name:</td>
          <td style="padding:12px 18px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${order.customer?.fullName}</td>
        </tr>
        <tr>
          <td style="padding:12px 18px;font-weight:bold;color:#475569;border-bottom:1px solid #e2e8f0;">Email & Mobile:</td>
          <td style="padding:12px 18px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${order.customer?.email} • ${order.customer?.phone}</td>
        </tr>
        <tr>
          <td style="padding:12px 18px;font-weight:bold;color:#475569;border-bottom:1px solid #e2e8f0;">Destination Emirate:</td>
          <td style="padding:12px 18px;color:#0f172a;font-weight:bold;border-bottom:1px solid #e2e8f0;">${order.shippingAddress?.emirate} (${order.shippingAddress?.area})</td>
        </tr>
        <tr>
          <td style="padding:12px 18px;font-weight:bold;color:#475569;border-bottom:1px solid #e2e8f0;">Grand Total:</td>
          <td style="padding:12px 18px;color:#059669;font-weight:800;font-size:15px;border-bottom:1px solid #e2e8f0;">AED ${order.pricing?.grandTotal.toFixed(2)}</td>
        </tr>
        <tr>
          <td style="padding:12px 18px;font-weight:bold;color:#475569;">Items Ordered:</td>
          <td style="padding:12px 18px;color:#334155;line-height:1.6;">${itemsSummary}</td>
        </tr>
      </table>

      ${order.deliveryNotes ? `
        <div style="background:#fef3c7;border:1px solid #fde68a;border-radius:10px;padding:12px 16px;margin-bottom:20px;font-size:12px;color:#92400e;">
          <strong>Customer Note:</strong> ${order.deliveryNotes}
        </div>
      ` : ""}

      <div style="text-align:center;margin-top:10px;">
        <a href="https://almalikgroup.com/admin/orders" target="_blank"
          style="display:inline-block;padding:14px 32px;background:#0f172a;color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;border-radius:12px;">
          Open Admin Orders Dashboard →
        </a>
      </div>
    `;

    const html = emailWrapper({
      title: "New Order Notification",
      subtitle: `Action Required: Order #${order.orderNumber} received`,
      badgeText: `AED ${order.pricing?.grandTotal.toFixed(2)}`,
      badgeColor: "#2563eb",
      bodyContent,
      supportEmail,
    });

    await transporter.sendMail({
      from: fromAdmin,
      to: adminRecipient,
      subject: `🚨 New Order Alert — ${order.orderNumber} (AED ${order.pricing?.grandTotal.toFixed(2)})`,
      html,
    });

    console.log(`✅ Admin sales alert email dispatched to: ${adminRecipient}`);
  } catch (err) {
    console.error("Error sending admin order alert:", err);
  }
};

// ── 3. SEND ORDER CONFIRMATION / SHIPPED / DELIVERED STATUS UPDATE TO CUSTOMER ──
export const sendCustomerStatusUpdate = async (order, previousStatus) => {
  try {
    // Exclude notification for internal Confirmed & Packing ("Processing"), Placed, and Refunded
    if (order.status === "Processing" || order.status === "Placed" || order.status === "Refunded") {
      return;
    }

    const { transporter, fromCustomer, supportEmail } = await getSmtpConfigAndTransporter();
    if (!transporter) return;

    let badgeText = order.status;
    let badgeColor = "#364f85";
    let title = `Order Update: #${order.orderNumber}`;
    let message = "";

    if (order.status === "Processing") {
      badgeText = "Order Confirmed & Processing";
      badgeColor = "#d97706";
      title = "Your Order is Confirmed!";
      message = `Your order <strong>${order.orderNumber}</strong> has been verified and confirmed. Our fulfillment team is currently packing your items at the Al Malik warehouse.`;
    } else if (order.status === "Shipped") {
      badgeText = "Out for Delivery";
      badgeColor = "#7c3aed";
      title = "Your Order is on the Way!";
      message = `Great news! Your order <strong>${order.orderNumber}</strong> has been handed over to our courier partner and is out for delivery to <strong>${order.shippingAddress?.emirate}</strong>.`;
    } else if (order.status === "Delivered") {
      badgeText = "Delivered Successfully";
      badgeColor = "#059669";
      title = "Your Order has been Delivered!";
      message = `Your order <strong>${order.orderNumber}</strong> has been successfully delivered to your address in <strong>${order.shippingAddress?.emirate}</strong>. We hope you enjoy your new office and stationery supplies!`;
    } else if (order.status === "Cancelled") {
      badgeText = "Order Cancelled";
      badgeColor = "#e11d48";
      title = "Order Cancellation Notice";
      message = `Your order <strong>${order.orderNumber}</strong> has been cancelled. Any stock reserved has been returned to our inventory.`;
    }

    const trackingHtml = order.tracking?.trackingNumber ? `
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px 20px;margin:20px 0;">
        <p style="margin:0 0 6px;font-size:11px;font-weight:700;text-transform:uppercase;color:#94a3b8;letter-spacing:1px;">
          Courier Tracking Details
        </p>
        <p style="margin:0;font-size:13px;color:#1e293b;">
          Courier: <strong>${order.tracking?.courier || "Al Malik Express Courier"}</strong>
        </p>
        <p style="margin:4px 0 0;font-size:13px;color:#1e293b;">
          Waybill / Tracking #: <strong style="font-family:monospace;color:#364f85;">${order.tracking?.trackingNumber}</strong>
        </p>
        ${order.tracking?.trackingUrl ? `
          <div style="margin-top:10px;">
            <a href="${order.tracking.trackingUrl}" target="_blank" style="font-size:12px;font-weight:700;color:#364f85;text-decoration:underline;">
              Click here to track package on courier website →
            </a>
          </div>
        ` : ""}
      </div>
    ` : "";

    const bodyContent = `
      <div style="margin-bottom:20px;">
        <p style="margin:0;font-size:15px;color:#1e293b;font-weight:600;">
          Dear ${order.customer?.fullName || "Valued Customer"},
        </p>
        <p style="margin:10px 0 0;font-size:14px;color:#475569;line-height:1.6;">
          ${message}
        </p>
      </div>

      ${trackingHtml}

      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 18px;margin-bottom:24px;font-size:12px;color:#64748b;">
        <span>Order Number: <strong>${order.orderNumber}</strong></span> • 
        <span>Grand Total: <strong>AED ${order.pricing?.grandTotal.toFixed(2)}</strong></span> • 
        <span>Destination: <strong>${order.shippingAddress?.emirate}</strong></span>
      </div>

      <div style="text-align:center;margin-top:20px;">
        <a href="https://almalikgroup.com/my-orders/${order._id}" target="_blank"
          style="display:inline-block;padding:14px 32px;background:#364f85;color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;border-radius:12px;">
          View Full Order Details & Invoice →
        </a>
      </div>
    `;

    const html = emailWrapper({
      title,
      subtitle: `Order #${order.orderNumber} Status Notification`,
      badgeText,
      badgeColor,
      bodyContent,
      supportEmail,
    });

    await transporter.sendMail({
      from: fromCustomer,
      to: order.customer.email,
      subject: `📦 Order ${badgeText}: ${order.orderNumber} | Al Malik Group`,
      html,
    });

    console.log(`✅ Status update email (${order.status}) dispatched to customer: ${order.customer.email}`);
  } catch (err) {
    console.error("Error sending customer status update email:", err);
  }
};

// ── 4. SEND CANCELLATION REQUEST NOTIFICATION TO ADMIN ──
export const sendAdminCancellationRequest = async (order, reason) => {
  try {
    const { transporter, fromAdmin, supportEmail } = await getSmtpConfigAndTransporter();
    if (!transporter) return;

    const adminRecipient = process.env.ADMIN_EMAIL || process.env.EMAIL_USER || supportEmail;

    const bodyContent = `
      <div style="background:#fff1f2;border:1px solid #fecdd3;border-radius:12px;padding:16px 20px;margin-bottom:20px;">
        <p style="margin:0;font-size:14px;color:#9f1239;font-weight:700;">
          ⚠️ Order Cancellation Requested by Customer
        </p>
        <p style="margin:6px 0 0;font-size:12px;color:#e11d48;">
          The customer has submitted a cancellation request before product dispatch. Please review and approve/reject in the admin panel.
        </p>
      </div>

      <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;margin-bottom:20px;font-size:13px;">
        <tr>
          <td style="padding:12px 18px;font-weight:bold;color:#475569;width:35%;border-bottom:1px solid #e2e8f0;">Order Number:</td>
          <td style="padding:12px 18px;color:#0f172a;font-weight:bold;font-family:monospace;border-bottom:1px solid #e2e8f0;">${order.orderNumber}</td>
        </tr>
        <tr>
          <td style="padding:12px 18px;font-weight:bold;color:#475569;border-bottom:1px solid #e2e8f0;">Customer:</td>
          <td style="padding:12px 18px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${order.customer?.fullName} (${order.customer?.phone})</td>
        </tr>
        <tr>
          <td style="padding:12px 18px;font-weight:bold;color:#475569;border-bottom:1px solid #e2e8f0;">Order Total:</td>
          <td style="padding:12px 18px;color:#059669;font-weight:800;border-bottom:1px solid #e2e8f0;">AED ${order.pricing?.grandTotal.toFixed(2)}</td>
        </tr>
        <tr>
          <td style="padding:12px 18px;font-weight:bold;color:#475569;border-bottom:1px solid #e2e8f0;">Current Status:</td>
          <td style="padding:12px 18px;color:#d97706;font-weight:bold;border-bottom:1px solid #e2e8f0;">${order.status} (Not Dispatched)</td>
        </tr>
        <tr>
          <td style="padding:12px 18px;font-weight:bold;color:#9f1239;vertical-align:top;">Cancellation Reason:</td>
          <td style="padding:12px 18px;color:#1e293b;font-weight:600;line-height:1.6;">${reason || "No reason specified by customer."}</td>
        </tr>
      </table>

      <div style="text-align:center;margin-top:10px;">
        <a href="https://almalikgroup.com/admin/orders" target="_blank"
          style="display:inline-block;padding:14px 32px;background:#e11d48;color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;border-radius:12px;">
          Review in Admin Orders Dashboard →
        </a>
      </div>
    `;

    const html = emailWrapper({
      title: "Cancellation Request",
      subtitle: `Action Required: Order #${order.orderNumber}`,
      badgeText: "Pending Review",
      badgeColor: "#e11d48",
      bodyContent,
      supportEmail,
    });

    await transporter.sendMail({
      from: fromAdmin,
      to: adminRecipient,
      subject: `⚠️ Order Cancellation Request: ${order.orderNumber} (${order.customer?.fullName})`,
      html,
    });

    console.log(`✅ Admin cancellation request alert sent for order ${order.orderNumber}`);
  } catch (err) {
    console.error("Error sending admin cancellation request email:", err);
  }
};

// ── 5. SEND CANCELLATION APPROVED EMAIL TO CUSTOMER ──
export const sendCustomerCancellationApproved = async (order, adminNote) => {
  try {
    const { transporter, fromCustomer, supportEmail } = await getSmtpConfigAndTransporter();
    if (!transporter) return;

    const bodyContent = `
      <div style="margin-bottom:20px;">
        <p style="margin:0;font-size:15px;color:#1e293b;font-weight:600;">
          Dear ${order.customer?.fullName || "Valued Customer"},
        </p>
        <p style="margin:10px 0 0;font-size:14px;color:#475569;line-height:1.6;">
          Your cancellation request for order <strong>${order.orderNumber}</strong> has been <strong>approved</strong> by our team. The order has been cancelled and any reserved items have been restocked.
        </p>
      </div>

      ${adminNote ? `
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 18px;margin-bottom:20px;font-size:13px;color:#334155;">
          <strong>Admin Note:</strong> ${adminNote}
        </div>
      ` : ""}

      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 18px;margin-bottom:24px;font-size:12px;color:#64748b;">
        <span>Order Number: <strong>${order.orderNumber}</strong></span> • 
        <span>Grand Total: <strong>AED ${order.pricing?.grandTotal.toFixed(2)}</strong></span> • 
        <span>Status: <strong style="color:#e11d48;">Cancelled</strong></span>
      </div>

      <div style="text-align:center;margin-top:20px;">
        <a href="https://almalikgroup.com/my-orders/${order._id}" target="_blank"
          style="display:inline-block;padding:14px 32px;background:#364f85;color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;border-radius:12px;">
          View Cancelled Order Record →
        </a>
      </div>
    `;

    const html = emailWrapper({
      title: "Order Cancellation Approved",
      subtitle: `Order #${order.orderNumber} has been cancelled`,
      badgeText: "Cancelled",
      badgeColor: "#e11d48",
      bodyContent,
      supportEmail,
    });

    await transporter.sendMail({
      from: fromCustomer,
      to: order.customer.email,
      subject: `✅ Order Cancelled: ${order.orderNumber} Cancellation Approved | Al Malik Group`,
      html,
    });

    console.log(`✅ Cancellation approval email dispatched to: ${order.customer.email}`);
  } catch (err) {
    console.error("Error sending cancellation approval email:", err);
  }
};

// ── 6. SEND CANCELLATION REJECTED EMAIL TO CUSTOMER ──
export const sendCustomerCancellationRejected = async (order, adminNote) => {
  try {
    const { transporter, fromCustomer, supportEmail } = await getSmtpConfigAndTransporter();
    if (!transporter) return;

    const bodyContent = `
      <div style="margin-bottom:20px;">
        <p style="margin:0;font-size:15px;color:#1e293b;font-weight:600;">
          Dear ${order.customer?.fullName || "Valued Customer"},
        </p>
        <p style="margin:10px 0 0;font-size:14px;color:#475569;line-height:1.6;">
          Regarding your cancellation request for order <strong>${order.orderNumber}</strong>: Our team was unable to cancel this order as it has already progressed towards dispatch.
        </p>
      </div>

      ${adminNote ? `
        <div style="background:#fffbeb;border:1px solid #fef3c7;border-radius:12px;padding:14px 18px;margin-bottom:20px;font-size:13px;color:#92400e;">
          <strong>Message from Al Malik Team:</strong> ${adminNote}
        </div>
      ` : ""}

      <div style="text-align:center;margin-top:20px;">
        <a href="https://almalikgroup.com/my-orders/${order._id}" target="_blank"
          style="display:inline-block;padding:14px 32px;background:#364f85;color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;border-radius:12px;">
          Track Your Order Live →
        </a>
      </div>
    `;

    const html = emailWrapper({
      title: "Order Cancellation Update",
      subtitle: `Order #${order.orderNumber} Status Notice`,
      badgeText: "Active Order",
      badgeColor: "#d97706",
      bodyContent,
      supportEmail,
    });

    await transporter.sendMail({
      from: fromCustomer,
      to: order.customer.email,
      subject: `📦 Order Update: ${order.orderNumber} Cancellation Request Update | Al Malik Group`,
      html,
    });
  } catch (err) {
    console.error("Error sending cancellation rejection email:", err);
  }
};

// ── 7. SEND REFUND CONFIRMATION EMAIL TO CUSTOMER ──
export const sendCustomerRefundConfirmation = async (order, refundDetails = {}) => {
  try {
    const { transporter, fromCustomer, supportEmail } = await getSmtpConfigAndTransporter();
    if (!transporter) return;

    const refundAmount = Number(refundDetails.amount || order.payment?.refund?.amount || order.pricing?.grandTotal || 0).toFixed(2);
    const refundTxn = refundDetails.transactionId || order.payment?.refund?.transactionId || order.payment?.transactionId || "N/A";
    const adminNote = refundDetails.adminNote || order.payment?.refund?.adminNote || "";
    const refundDate = new Date().toLocaleDateString("en-AE", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const bodyContent = `
      <div style="text-align:center;margin-bottom:28px;">
        <div style="display:inline-block;width:64px;height:64px;line-height:64px;border-radius:50%;background:#ecfdf5;color:#059669;font-size:32px;margin-bottom:12px;">
          ✓
        </div>
        <h2 style="margin:0;font-size:22px;color:#065f46;font-weight:800;">
          Refund Successfully Processed
        </h2>
        <p style="margin:8px 0 0;font-size:14px;color:#64748b;">
          A full refund has been credited back to your original payment method.
        </p>
      </div>

      <!-- Refund Breakdown Box -->
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:24px;margin-bottom:24px;">
        <table width="100%" cellpadding="6" cellspacing="0" style="font-size:13px;color:#334155;">
          <tr>
            <td style="color:#64748b;">Order Number:</td>
            <td align="right" style="font-weight:700;color:#0f172a;">${order.orderNumber}</td>
          </tr>
          <tr>
            <td style="color:#64748b;">Refund Amount:</td>
            <td align="right" style="font-size:18px;font-weight:800;color:#059669;">AED ${refundAmount}</td>
          </tr>
          <tr>
            <td style="color:#64748b;">Refund Method:</td>
            <td align="right" style="font-weight:600;color:#334155;">Credit / Debit Card</td>
          </tr>
          <tr>
            <td style="color:#64748b;">Refund Date:</td>
            <td align="right" style="color:#334155;">${refundDate}</td>
          </tr>
          <tr>
            <td style="color:#64748b;">Reference / Transaction ID:</td>
            <td align="right" style="font-family:monospace;font-size:12px;color:#475569;">${refundTxn}</td>
          </tr>
          <tr>
            <td style="color:#64748b;">Payment Status:</td>
            <td align="right">
              <span style="display:inline-block;padding:3px 10px;border-radius:20px;background:#d1fae5;color:#065f46;font-size:11px;font-weight:700;">
                Amount Refunded
              </span>
            </td>
          </tr>
        </table>
      </div>

      ${adminNote ? `
        <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:14px 18px;margin-bottom:24px;font-size:13px;color:#1e40af;">
          <strong>Refund Note:</strong> ${adminNote}
        </div>
      ` : ""}

      <!-- Bank Notice -->
      <div style="background:#fffbeb;border:1px solid #fef3c7;border-radius:12px;padding:16px;margin-bottom:24px;font-size:12px;color:#92400e;line-height:1.6;">
        <strong>Bank Processing Timeline:</strong> Depending on your card issuing bank (e.g. Emirates NBD, ADCB, Mashreq, FAB), the refunded amount typically appears on your bank statement within <strong>3 to 5 business days</strong>.
      </div>

      <div style="text-align:center;margin-top:20px;">
        <a href="https://almalikgroup.com/my-orders/${order._id}" target="_blank"
          style="display:inline-block;padding:14px 32px;background:#364f85;color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;border-radius:12px;">
          View Refunded Order Details →
        </a>
      </div>
    `;

    const html = emailWrapper({
      title: "Refund Confirmation",
      subtitle: `AED ${refundAmount} refunded for Order #${order.orderNumber}`,
      badgeText: "Amount Refunded",
      badgeColor: "#059669",
      bodyContent,
      supportEmail,
    });

    await transporter.sendMail({
      from: fromCustomer,
      to: order.customer.email,
      subject: `💸 Refund Confirmed: AED ${refundAmount} for Order ${order.orderNumber} | Al Malik Group`,
      html,
    });

    console.log(`✅ Refund confirmation email dispatched to: ${order.customer.email}`);
  } catch (err) {
    console.error("Error sending refund confirmation email:", err);
  }
};
