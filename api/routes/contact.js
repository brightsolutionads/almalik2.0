// backend/routes/contact.js
import express from "express";
import nodemailer from "nodemailer";
import { getSmtpConfigAndTransporter } from "../services/emailService.js";

const router = express.Router();

// ─── Shared HTML Helpers ─────────────────────────────────────────────────────

const emailWrapper = (badgeText, badgeColor, title, bodyContent) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:#f0f4f8;font-family:'Segoe UI',Arial,sans-serif;">

  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f4f8;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="620" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.10);max-width:620px;">

          <!-- ── Header ── -->
          <tr>
            <td style="background:linear-gradient(135deg,#1a1a2e 0%,#16213e 60%,#0f3460 100%);padding:36px 40px 28px;text-align:center;">
              <p style="margin:0 0 6px;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#a0aec0;">Al Malik Groups</p>
              <h1 style="margin:0;font-size:26px;font-weight:700;color:#ffffff;letter-spacing:-0.5px;">${title}</h1>
              <span style="display:inline-block;margin-top:12px;padding:4px 16px;border-radius:20px;background:${badgeColor};color:#fff;font-size:12px;font-weight:600;letter-spacing:1px;">${badgeText}</span>
            </td>
          </tr>

          <!-- ── Body ── -->
          <tr>
            <td style="padding:32px 40px;">
              ${bodyContent}
            </td>
          </tr>

          <!-- ── Footer ── -->
          <tr>
            <td style="background:#f7fafc;padding:20px 40px;border-top:1px solid #e2e8f0;text-align:center;">
              <p style="margin:0;font-size:12px;color:#a0aec0;">© ${new Date().getFullYear()} Al Malik Groups — All rights reserved</p>
              <p style="margin:4px 0 0;font-size:11px;color:#cbd5e0;">This email was sent automatically from the website enquiry form.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>

</body>
</html>
`;

const infoCard = (rows) => `
  <table width="100%" cellpadding="0" cellspacing="0"
    style="background:#f7fafc;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;margin-bottom:20px;">
    ${rows.map((r, i) => `
      <tr style="background:${i % 2 === 0 ? "#ffffff" : "#f7fafc"};">
        <td style="padding:12px 20px;font-size:13px;font-weight:600;color:#4a5568;width:38%;border-right:1px solid #e2e8f0;">
          ${r.label}
        </td>
        <td style="padding:12px 20px;font-size:13px;color:#2d3748;">
          ${r.value}
        </td>
      </tr>
    `).join("")}
  </table>
`;

const sectionTitle = (text) => `
  <p style="margin:0 0 10px;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#718096;">${text}</p>
`;

const divider = () => `<div style="height:1px;background:#e2e8f0;margin:24px 0;"></div>`;

const messageBox = (text) => `
  <div style="background:#f0f4f8;border-left:4px solid #0f3460;border-radius:0 8px 8px 0;padding:16px 20px;margin-bottom:20px;">
    <p style="margin:0;font-size:14px;color:#2d3748;line-height:1.7;">${text}</p>
  </div>
`;

const viewButton = (link) => `
  <div style="text-align:center;margin-top:28px;">
    <a href="${link}" target="_blank"
      style="display:inline-block;padding:14px 36px;background:linear-gradient(135deg,#0f3460,#1a1a2e);
             color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;border-radius:8px;
             letter-spacing:0.5px;">
      View Product →
    </a>
  </div>
`;

// ─── Route ───────────────────────────────────────────────────────────────────

// POST /api/contact/send-email
router.post("/send-email", async (req, res) => {
  const {
    name,
    email,
    phone,
    message,
    feedback,
    enquiry,
    enquiryType,
    productName,
    brand,
    category,
    price,
    model,
    color,
    link,
    items,
    subtotal,
  } = req.body;

  if (!name || !email || !phone) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const smtpInfo = await getSmtpConfigAndTransporter();
    const transporter =
      smtpInfo.transporter ||
      nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });
    const recipientEmail = smtpInfo.supportEmail || "age01@emirates.net.ae";
    const fromHeader = smtpInfo.fromAdmin || `"Al Malik Groups" <${process.env.EMAIL_USER}>`;

    let subject = "";
    let htmlBody = "";

    // ─────────────────────────────────────────────────────────────────────────
    // Feedback / Contact Form
    // ─────────────────────────────────────────────────────────────────────────
    if (!enquiryType) {
      subject = "📩 Contact Form Enquiry — Al Malik Groups";

      const body = `
        ${sectionTitle("Sender Details")}
        ${infoCard([
          { label: "👤 Full Name",     value: name },
          { label: "📧 Email Address", value: `<a href="mailto:${email}" style="color:#0f3460;">${email}</a>` },
          { label: "📞 Phone Number",  value: phone },
          { label: "✅ Enquiry Type",  value: enquiry },
        ])}

        ${divider()}

        ${sectionTitle("Message")}
        ${messageBox(message || "No message provided.")}

        ${feedback ? `
          ${sectionTitle("Feedback")}
          ${messageBox(feedback)}
        ` : ""}
      `;

      htmlBody = emailWrapper("Contact Form", "#38a169", "New Contact Enquiry", body);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Product Enquiry
    // ─────────────────────────────────────────────────────────────────────────
    else if (enquiryType === "Product Enquiry") {
      subject = `🛒 Product Enquiry — ${productName} | Al Malik Groups`;

      const body = `
        ${sectionTitle("Customer Details")}
        ${infoCard([
          { label: "👤 Full Name",     value: name },
          { label: "📧 Email Address", value: `<a href="mailto:${email}" style="color:#0f3460;">${email}</a>` },
          { label: "📞 Phone Number",  value: phone },
        ])}

        ${divider()}

        ${sectionTitle("Product Details")}
        ${infoCard([
          { label: "🏷️ Product Name", value: productName || "N/A" },
          { label: "📂 Category",     value: category   || "N/A" },
          { label: "🏭 Brand",        value: brand      || "N/A" },
          { label: "🔧 Model",        value: model      || "N/A" },
          { label: "🎨 Color",        value: color      || "N/A" },
          { label: "💰 Price",        value: price ? `AED ${price}` : "To Be Disclosed" },
        ])}

        ${link ? viewButton(link) : ""}
      `;

      htmlBody = emailWrapper("Product Enquiry", "#d69e2e", "New Product Enquiry", body);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Cart Enquiry (All Cart Products)
    // ─────────────────────────────────────────────────────────────────────────
    else if (enquiryType === "Cart Enquiry") {
      const cartList = Array.isArray(items) ? items : [];
      const totalItems = cartList.reduce((sum, it) => sum + (Number(it.quantity) || 1), 0);
      subject = `🛒 Cart Enquiry (${totalItems} Items) — ${name} | Al Malik Groups`;

      const itemsTable = `
        <table width="100%" cellpadding="0" cellspacing="0"
          style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;margin-bottom:20px;border-collapse:collapse;">
          <thead>
            <tr style="background:#0f3460;color:#ffffff;text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:0.5px;">
              <th style="padding:12px 14px;">Product</th>
              <th style="padding:12px 10px;text-align:center;">Qty</th>
              <th style="padding:12px 14px;text-align:right;">Price</th>
              <th style="padding:12px 14px;text-align:right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${cartList.map((it, i) => {
              const qty = Number(it.quantity) || 1;
              const unitPrice = Number(it.price) || 0;
              const lineTotal = unitPrice * qty;
              return `
                <tr style="background:${i % 2 === 0 ? "#ffffff" : "#f7fafc"};border-top:1px solid #e2e8f0;font-size:13px;color:#2d3748;">
                  <td style="padding:12px 14px;">
                    <strong>${it.productName || "Product"}</strong>
                    ${it.brand ? `<br/><span style="font-size:11px;color:#718096;">Brand: ${it.brand}</span>` : ""}
                  </td>
                  <td style="padding:12px 10px;text-align:center;font-weight:700;">${qty}</td>
                  <td style="padding:12px 14px;text-align:right;">${unitPrice > 0 ? `AED ${unitPrice.toLocaleString()}` : "On Request"}</td>
                  <td style="padding:12px 14px;text-align:right;font-weight:700;">${unitPrice > 0 ? `AED ${lineTotal.toLocaleString()}` : "On Request"}</td>
                </tr>
              `;
            }).join("")}
            <tr style="background:#edf2f7;border-top:2px solid #cbd5e0;font-size:14px;font-weight:800;color:#1a202c;">
              <td colspan="3" style="padding:14px;text-align:right;">Estimated Subtotal (${totalItems} items):</td>
              <td style="padding:14px;text-align:right;color:#0f3460;">AED ${Number(subtotal || 0).toLocaleString()}</td>
            </tr>
          </tbody>
        </table>
      `;

      const body = `
        ${sectionTitle("Customer Details")}
        ${infoCard([
          { label: "👤 Full Name",     value: name },
          { label: "📧 Email Address", value: `<a href="mailto:${email}" style="color:#0f3460;">${email}</a>` },
          { label: "📞 Phone Number",  value: phone },
        ])}

        ${divider()}

        ${sectionTitle(`Cart Products (${cartList.length} Items)`)}
        ${itemsTable}

        ${message ? `
          ${sectionTitle("Customer Note")}
          ${messageBox(message)}
        ` : ""}
      `;

      htmlBody = emailWrapper("Cart Enquiry", "#2b6cb0", "New Cart Enquiry", body);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Send
    // ─────────────────────────────────────────────────────────────────────────
    await transporter.sendMail({
      from: fromHeader,
      to: recipientEmail,
      replyTo: email,
      subject,
      html: htmlBody,
    });

    return res.status(200).json({ message: "Email sent successfully" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to send email" });
  }
});

export default router;