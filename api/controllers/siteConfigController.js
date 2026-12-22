import SiteConfig from "../models/SiteConfig.js";
import { broadcastSiteConfig, broadcastShippingConfig } from "../services/websocketService.js";
import nodemailer from "nodemailer";

// GET /api/site-config (public)
export const getSiteConfig = async (req, res) => {
  try {
    res.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    res.set("Pragma", "no-cache");
    res.set("Expires", "0");

    let config = await SiteConfig.findOne();
    if (!config) {
      config = await SiteConfig.create({});
    }
    // ensure heroSlides has defaults if empty
    if (!config.heroSlides || config.heroSlides.length === 0) {
      config.heroSlides = [
        {
          badge: "Trusted Since 1973",
          heading: "Quality Products. Trusted Service.",
          description: "Discover quality stationery and essential supplies for schools, offices, businesses, and everyday needs.",
          primaryLabel: "Explore Products",
          primaryLink: "/products",
          secondaryLabel: "Contact Us",
          secondaryLink: "/contact",
          desktop: "",
          mobile: "",
        },
        {
          badge: "Wholesale & Bulk Supply",
          heading: "Everything You Need, All in One Place",
          description: "Reliable stationery solutions and bulk supplies for businesses, schools, retailers, and organizations across the UAE.",
          primaryLabel: "Shop Now",
          primaryLink: "/products",
          secondaryLabel: "Get a Quote",
          secondaryLink: "/contact",
          desktop: "",
          mobile: "",
        },
        {
          badge: "Serving Businesses Across the UAE",
          heading: "Your Trusted Partner for Quality Supplies",
          description: "From everyday essentials to bulk requirements, we deliver quality products with dependable service you can count on.",
          primaryLabel: "Browse Products",
          primaryLink: "/products",
          secondaryLabel: "Contact Us",
          secondaryLink: "/contact",
          desktop: "",
          mobile: "",
        },
      ];
      await config.save();
    }
    const configObj = config.toObject();
    if (configObj.smtp) {
      // Don't leak raw password on public unauthenticated requests
      configObj.smtp.hasPassword = !!configObj.smtp.pass;
      delete configObj.smtp.pass;
    }
    res.json(configObj);
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch site config" });
  }
};

// GET /api/site-config/admin (admin protected - includes full config)
export const getAdminSiteConfig = async (req, res) => {
  try {
    let config = await SiteConfig.findOne();
    if (!config) {
      config = await SiteConfig.create({});
    }
    res.json(config);
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch admin site config" });
  }
};

// PUT /api/site-config (admin protected)
export const updateSiteConfig = async (req, res) => {
  try {
    const {
      phone,
      whatsapp,
      email,
      supportEmail,
      address,
      workingHours,
      branch1Name,
      branch2Name,
      branch2Phone,
      branch2Whatsapp,
      branch2Email,
      branch2Address,
      floatingCallNumber,
      whatsappWidgetNumber,
      whatsappWidgetMsg,
      heroSlides,
      facebook,
      instagram,
      linkedin,
      footerBio,
      smtp,
    } = req.body;

    let config = await SiteConfig.findOne();
    if (!config) {
      config = new SiteConfig();
    }

    if (phone !== undefined) config.phone = phone;
    if (whatsapp !== undefined) config.whatsapp = whatsapp;
    if (email !== undefined) config.email = email;
    if (supportEmail !== undefined) config.supportEmail = supportEmail;
    if (address !== undefined) config.address = address;
    if (workingHours !== undefined) config.workingHours = workingHours;
    if (branch1Name !== undefined) config.branch1Name = branch1Name;
    if (branch2Name !== undefined) config.branch2Name = branch2Name;
    if (branch2Phone !== undefined) config.branch2Phone = branch2Phone;
    if (branch2Whatsapp !== undefined) config.branch2Whatsapp = branch2Whatsapp;
    if (branch2Email !== undefined) config.branch2Email = branch2Email;
    if (branch2Address !== undefined) config.branch2Address = branch2Address;
    if (floatingCallNumber !== undefined) config.floatingCallNumber = floatingCallNumber;
    if (whatsappWidgetNumber !== undefined) config.whatsappWidgetNumber = whatsappWidgetNumber;
    if (whatsappWidgetMsg !== undefined) config.whatsappWidgetMsg = whatsappWidgetMsg;
    if (heroSlides !== undefined) {
      config.heroSlides = heroSlides;
      config.markModified("heroSlides");
    }
    if (facebook !== undefined) config.facebook = facebook;
    if (instagram !== undefined) config.instagram = instagram;
    if (linkedin !== undefined) config.linkedin = linkedin;
    if (footerBio !== undefined) config.footerBio = footerBio;
    if (req.body.shipping !== undefined) {
      config.shipping = req.body.shipping;
      config.markModified("shipping");
    }
    if (smtp && typeof smtp === "object") {
      if (!config.smtp) config.smtp = {};
      if (smtp.host !== undefined) config.smtp.host = smtp.host;
      if (smtp.port !== undefined) config.smtp.port = Number(smtp.port) || 587;
      if (smtp.secure !== undefined) config.smtp.secure = Boolean(smtp.secure);
      if (smtp.user !== undefined) config.smtp.user = smtp.user;
      if (smtp.pass !== undefined && smtp.pass !== "") config.smtp.pass = smtp.pass;
      if (smtp.fromName !== undefined) config.smtp.fromName = smtp.fromName;
      if (smtp.fromEmail !== undefined) config.smtp.fromEmail = smtp.fromEmail;
      config.markModified("smtp");
    }

    await config.save();

    // Broadcast instant update to all connected clients via WebSocket
    broadcastSiteConfig(config);

    res.json({ message: "Site configuration updated successfully", config });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to update site config" });
  }
};

// POST /api/site-config/test-smtp (admin protected - test email sending)
export const testSmtpConnection = async (req, res) => {
  try {
    const { host, port, secure, user, pass, fromEmail, fromName, toEmail } = req.body;
    let effectiveHost = host;
    let effectivePort = Number(port) || 587;
    let effectiveSecure = secure !== undefined ? secure : effectivePort === 465;
    let effectiveUser = user;
    let effectivePass = pass;
    let effectiveFromEmail = fromEmail || user;
    let effectiveFromName = fromName || "Al Malik Group";

    // If password wasn't passed in test body, pull saved pass from DB
    if (!effectivePass) {
      const config = await SiteConfig.findOne();
      if (config?.smtp?.pass) {
        effectivePass = config.smtp.pass;
        if (!effectiveUser) effectiveUser = config.smtp.user;
        if (!effectiveHost) effectiveHost = config.smtp.host;
        if (!effectiveFromEmail) effectiveFromEmail = config.smtp.fromEmail || config.smtp.user;
        if (!effectiveFromName) effectiveFromName = config.smtp.fromName;
      }
    }

    if (!effectiveUser || !effectivePass) {
      return res.status(400).json({
        success: false,
        message: "Missing SMTP credentials. Please enter a valid username/email and password.",
      });
    }

    const testRecipient = toEmail || effectiveUser;

    const transporter = nodemailer.createTransport({
      host: effectiveHost || "smtp.gmail.com",
      port: effectivePort,
      secure: effectiveSecure,
      auth: {
        user: effectiveUser,
        pass: effectivePass,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    await transporter.verify();

    await transporter.sendMail({
      from: `"${effectiveFromName}" <${effectiveFromEmail}>`,
      to: testRecipient,
      subject: "✅ SMTP Test Connection Successful - Al Malik Group",
      html: `
        <div style="font-family:'Segoe UI',Helvetica,Arial,sans-serif;max-width:540px;margin:20px auto;padding:24px;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;">
          <h2 style="color:#364f85;margin-top:0;">Al Malik Group • SMTP Verified</h2>
          <p style="color:#334155;font-size:14px;line-height:1.6;">
            Your custom SMTP email settings have been verified and connected successfully! Outgoing automated order receipts, delivery notifications, and status emails will be dispatched using this configuration.
          </p>
          <div style="background:#f8fafc;padding:14px 18px;border-radius:12px;font-size:13px;color:#475569;margin-top:16px;border:1px solid #e2e8f0;">
            <p style="margin:4px 0;"><strong>Host:</strong> ${effectiveHost}:${effectivePort}</p>
            <p style="margin:4px 0;"><strong>User / From:</strong> ${effectiveFromName} &lt;${effectiveFromEmail}&gt;</p>
            <p style="margin:4px 0;"><strong>Encryption:</strong> ${effectiveSecure ? "SSL (Secure)" : "TLS"}</p>
            <p style="margin:4px 0;"><strong>Test Recipient:</strong> ${testRecipient}</p>
          </div>
        </div>
      `,
    });

    res.json({
      success: true,
      message: `SMTP verified successfully! Test email dispatched to ${testRecipient}.`,
    });
  } catch (err) {
    console.error("Test SMTP error:", err);
    res.status(400).json({
      success: false,
      message: `SMTP verification failed: ${err.message}`,
    });
  }
};

// GET /api/site-config/shipping (public)
export const getShippingConfig = async (req, res) => {
  try {
    res.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    res.set("Pragma", "no-cache");
    res.set("Expires", "0");

    let config = await SiteConfig.findOne();
    if (!config) {
      config = await SiteConfig.create({});
    }
    const defaultRates = {
      Dubai: 15,
      "Abu Dhabi": 25,
      Sharjah: 20,
      Ajman: 20,
      "Ras Al Khaimah": 30,
      "Umm Al Quwain": 30,
      Fujairah: 35,
    };
    const shipping = config.shipping || {
      freeDeliveryEnabled: true,
      freeDeliveryThreshold: 200,
      rates: defaultRates,
      estimatedDeliveryText: "1 – 3 business days across UAE",
      vatRate: 0.05,
    };

    const ratesObj = shipping.rates instanceof Map 
      ? Object.fromEntries(shipping.rates) 
      : (shipping.rates || defaultRates);

    res.json({
      freeDeliveryEnabled: shipping.freeDeliveryEnabled !== undefined ? shipping.freeDeliveryEnabled : true,
      freeDeliveryThreshold: Number(shipping.freeDeliveryThreshold) || 200,
      rates: ratesObj,
      estimatedDeliveryText: shipping.estimatedDeliveryText || "1 – 3 business days across UAE",
      vatRate: shipping.vatRate !== undefined ? Number(shipping.vatRate) : 0.05,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch shipping configuration" });
  }
};

// PUT /api/site-config/shipping (admin protected)
export const updateShippingConfig = async (req, res) => {
  try {
    const { freeDeliveryEnabled, freeDeliveryThreshold, rates, estimatedDeliveryText, vatRate } = req.body;
    let config = await SiteConfig.findOne();
    if (!config) {
      config = new SiteConfig();
    }
    if (!config.shipping) {
      config.shipping = {};
    }
    if (freeDeliveryEnabled !== undefined) config.shipping.freeDeliveryEnabled = freeDeliveryEnabled;
    if (freeDeliveryThreshold !== undefined) config.shipping.freeDeliveryThreshold = Number(freeDeliveryThreshold);
    if (rates !== undefined) {
      config.shipping.rates = rates;
      config.markModified("shipping.rates");
    }
    if (estimatedDeliveryText !== undefined) config.shipping.estimatedDeliveryText = estimatedDeliveryText;
    if (vatRate !== undefined) config.shipping.vatRate = Number(vatRate);

    config.markModified("shipping");
    await config.save();

    const ratesObj = config.shipping.rates instanceof Map 
      ? Object.fromEntries(config.shipping.rates) 
      : config.shipping.rates;

    // Broadcast instant shipping rates update via WebSocket
    broadcastShippingConfig({
      freeDeliveryEnabled: config.shipping.freeDeliveryEnabled,
      freeDeliveryThreshold: config.shipping.freeDeliveryThreshold,
      rates: ratesObj,
      estimatedDeliveryText: config.shipping.estimatedDeliveryText,
      vatRate: config.shipping.vatRate,
    });

    res.json({
      success: true,
      message: "Shipping rates and free delivery threshold updated successfully!",
      shipping: {
        freeDeliveryEnabled: config.shipping.freeDeliveryEnabled,
        freeDeliveryThreshold: config.shipping.freeDeliveryThreshold,
        rates: ratesObj,
        estimatedDeliveryText: config.shipping.estimatedDeliveryText,
        vatRate: config.shipping.vatRate,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to update shipping configuration" });
  }
};

// POST /api/site-config/upload-banner (admin protected)
export const uploadBannerImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image file provided" });
    }
    const imageUrl = `/uploads/${req.file.filename}`;
    res.json({ imageUrl });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to upload image" });
  }
};
