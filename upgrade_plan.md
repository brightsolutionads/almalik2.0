# Al Malik — Lean E-Commerce Upgrade Plan

> **Rules:** Tailwind only · Native `fetch` only · No extra form/validation libs · UAE users only · Card payment only · No guest checkout · Admin only (no staff) · VAT 5% · Free delivery above X AED · 7 Emirates shipping costs · Stock management · Web Push notifications

---

## Current Stack (keep everything as-is)
| Layer | Tech |
|---|---|
| Frontend | React 19 + Vite + Tailwind CSS |
| Backend | Node.js + Express (ESM) |
| DB | MongoDB + Mongoose |
| Cache | Redis |
| Auth | JWT in `localStorage` (already working for Admin) |
| Notifications | Nodemailer (already installed) |
| Uploads | Multer (already installed) |

**New packages needed (backend only, 3 total):**
```bash
npm install express-rate-limit web-push
# + whichever card gateway SDK: e.g. npm install telr  OR  npm install paytabs-node
```
> Frontend: **zero new packages.** Everything with Tailwind + fetch + react-hot-toast (already installed).

---

## Architecture Flow

```mermaid
flowchart TD
    A[Customer: Register / Login] --> B[Browse Products]
    B --> C[Add to Cart]
    C --> D[Checkout]
    D --> E{Billing Address\nUAE · 7 Emirates}
    E --> F[Shipping Cost\nby Emirate]
    F --> G[Billing Summary\nSubtotal + Shipping + VAT 5%\nFree delivery if above X AED]
    G --> H[Card Payment\nTelr / PayTabs]
    H --> I[Order Placed]
    I --> J[Push Notification\nto Customer]
    I --> K[Admin notified]
    K --> L[Admin Updates Status]
    L --> M[Push Notification\nto Customer on each update]
```

---

## Phase 1 — Customer Auth (Email + Password)

### 1.1 New Model: `api/models/User.js`
```js
{
  fullName:  { type: String, required: true },
  email:     { type: String, required: true, unique: true, lowercase: true },
  password:  String,          // bcrypt — already have bcryptjs
  phone:     String,          // optional, UAE format display only
  addresses: [AddressSchema], // saved addresses
  pushSubscription: Object,   // Web Push subscription object
  isActive:  { type: Boolean, default: true },
  isDeleted: { type: Boolean, default: false },
}, { timestamps: true }
```

**AddressSchema (embedded):**
```js
{
  label:        String,   // "Home" / "Office"
  fullName:     String,
  phone:        String,
  emirate:      { type: String, enum: ['Abu Dhabi','Dubai','Sharjah','Ajman','Umm Al Quwain','Ras Al Khaimah','Fujairah'] },
  area:         String,
  buildingName: String,
  flatNo:       String,
  landmark:     String,
  isDefault:    { type: Boolean, default: false }
}
```

### 1.2 Auth Routes: `api/routes/userRoutes.js`
| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | email + password + fullName → save user, return JWT |
| POST | `/api/auth/login` | email + password → verify → return JWT |
| GET | `/api/auth/me` | Get logged-in user profile (protected) |
| PUT | `/api/auth/me` | Update name, phone, password |
| POST | `/api/auth/address` | Add address |
| PUT | `/api/auth/address/:id` | Edit address |
| DELETE | `/api/auth/address/:id` | Delete address |

### 1.3 Auth Middleware — extend `api/middleware/auth.js`
Keep existing admin middleware. Add a **customer middleware**:
```js
// verifyCustomer — reads JWT, sets req.userId
// verifyAdmin   — reads JWT, sets req.adminId (existing, rename cleanly)
```
Both in the same file, exported separately.

### 1.4 Frontend Auth — Native Tailwind Validation
**No library.** Use `useState` for errors + HTML5 `required`/`pattern` attributes + inline Tailwind error messages.

```
client/src/pages/auth/
  Register.jsx   — fullName, email, password, confirmPassword
  Login.jsx      — email, password
```

**Validation pattern (all custom, zero libraries):**
```jsx
// Email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// Password: min 8 chars (check in JS)
// Show red border + error text below field on submit attempt
const [errors, setErrors] = useState({});

const validate = () => {
  const e = {};
  if (!form.email.match(...)) e.email = "Enter a valid email";
  if (form.password.length < 8) e.password = "Min 8 characters";
  setErrors(e);
  return Object.keys(e).length === 0;
};
```

### 1.5 Customer Auth State — Context API (no Zustand)
```
client/src/context/AuthContext.jsx
```
- Wraps the whole app
- Stores `user` object + `token` from `localStorage`
- `login(token, user)` / `logout()` functions
- `useAuth()` hook used everywhere

### 1.6 Protected Route for Customers
```
client/src/components/CustomerRoute.jsx
// Redirect to /login if no customer token
```

---

## Phase 2 — Cart System

### 2.1 Cart stored in `localStorage` (synced to DB on login)
No server cart session needed for performance. **Cart = localStorage key `cartItems`.**
On login → POST cart to server for order creation later.

### 2.2 Cart Context: `client/src/context/CartContext.jsx`
```jsx
// CartContext provides:
cartItems, addToCart(product, qty), removeFromCart(id),
updateQty(id, qty), clearCart(), cartCount, cartTotal
// All persisted to localStorage
```

### 2.3 Cart UI
```
client/src/components/CartDrawer.jsx   // Slide-in from right on header cart icon click
client/src/pages/Cart.jsx              // /cart full page
```

**Header changes:**
- Cart icon with item count badge (read from CartContext)
- User avatar / dropdown (login, my orders, logout)

### 2.4 Product Card — Add to Cart button
Extend existing `ProductCard.jsx`:
- **"Add to Cart"** button → calls `addToCart()`
- Show **"Out of Stock"** badge if `product.quantity === 0` → disable button
- Keep existing wishlist (localStorage, already works)

---

## Phase 3 — Checkout Page

### 3.1 Route: `/checkout` (CustomerRoute protected)

### 3.2 Layout: Single page, 2 columns (desktop) / stacked (mobile)
**Left column — Form:**
1. Delivery Address (select saved OR add new inline)
2. Emirate selector → auto-calculates shipping cost

**Right column — Order Summary (sticky):**
- Items list
- Subtotal
- Shipping cost (by Emirate)
- Discount (if coupon applied)
- VAT (5% on subtotal + shipping − discount)
- **Total**
- Free delivery badge if subtotal ≥ threshold

### 3.3 Billing Address Form (`client/src/components/AddressForm.jsx`)
```
Country:      UAE  (hardcoded, not editable — greyed out field)
Emirate:      <select> — 7 options only
Full Name:    text input
Phone:        text input (UAE +971, pattern validation)
Area:         text input
Building:     text input
Flat No:      text input
Landmark:     text input (optional)
```
All validation: native JS checks + Tailwind error styling. No library.

### 3.4 Pricing Calculation Logic (`client/src/utils/pricing.js`)
```js
export const UAE_SHIPPING = {
  'Dubai':            15,
  'Sharjah':          20,
  'Ajman':            20,
  'Abu Dhabi':        25,
  'Ras Al Khaimah':  30,
  'Umm Al Quwain':   30,
  'Fujairah':         35,
};

export const FREE_DELIVERY_THRESHOLD = 200; // AED — set via admin config
export const VAT_RATE = 0.05;

export function calcOrder(items, emirate, discount = 0) {
  const subtotal    = items.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping    = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : UAE_SHIPPING[emirate] || 20;
  const taxable     = subtotal + shipping - discount;
  const vat         = parseFloat((taxable * VAT_RATE).toFixed(2));
  const total       = parseFloat((taxable + vat).toFixed(2));
  return { subtotal, shipping, discount, vat, total };
}
```

> [!IMPORTANT]
> The `FREE_DELIVERY_THRESHOLD` and `UAE_SHIPPING` costs should be configurable from the Admin panel and stored in a `ShippingConfig` document in MongoDB. `pricing.js` pulls the live values from an API call, not hardcoded constants.

---

## Phase 4 — Discount / Coupon System

### 4.1 Coupon Model: `api/models/Coupon.js`
```js
{
  code:         { type: String, required: true, unique: true, uppercase: true },
  type:         { type: String, enum: ['percentage', 'flat'] }, // e.g. 10% or AED 20
  value:        Number,
  minOrderAED:  Number,    // minimum cart value to apply
  maxUses:      Number,    // total allowed redemptions
  usedCount:    { type: Number, default: 0 },
  expiresAt:    Date,
  isActive:     { type: Boolean, default: true },
}, { timestamps: true }
```

### 4.2 Coupon Routes
| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/api/coupon/apply` | Customer | Validate code, return discount amount |
| GET | `/api/admin/coupons` | Admin | List all coupons |
| POST | `/api/admin/coupons` | Admin | Create coupon |
| PUT | `/api/admin/coupons/:id` | Admin | Edit coupon |
| DELETE | `/api/admin/coupons/:id` | Admin | Delete coupon |

### 4.3 Checkout Coupon UI
```
[Coupon Code Input] [Apply Button]
→ success: green tick + discount line in summary
→ error: red message below input
```
Fetches `/api/coupon/apply` with `fetch`. No library.

---

## Phase 5 — Payment (Card Only — Telr / PayTabs)

### 5.1 Recommended: **Telr** (most used in UAE, AED settlement, easy API)
Alternative: **PayTabs** (similar, also UAE native)

### 5.2 Payment Flow
```mermaid
sequenceDiagram
    Customer->>Frontend: Click "Pay Now"
    Frontend->>Backend: POST /api/payment/initiate (order details)
    Backend->>Telr API: Create payment session
    Telr API-->>Backend: Returns hosted payment URL
    Backend-->>Frontend: { paymentUrl }
    Frontend->>Telr Hosted Page: Redirect customer
    Customer->>Telr Hosted Page: Enters card details (3DS)
    Telr-->>Backend: POST /api/payment/webhook (success/fail)
    Backend->>Backend: Verify HMAC signature
    Backend->>MongoDB: Update order paymentStatus + orderStatus
    Backend->>Customer: Push Notification (Web Push)
    Telr-->>Frontend: Redirect to /order-success?ref=XXX
```

### 5.3 Payment Routes: `api/routes/paymentRoutes.js`
| Method | Route | Description |
|---|---|---|
| POST | `/api/payment/initiate` | Create Telr session → return hosted URL |
| POST | `/api/payment/webhook` | Telr callback → verify signature → update order |
| GET | `/api/payment/verify/:orderRef` | Frontend polls after redirect to confirm status |

### 5.4 Security
```js
// Webhook: verify HMAC-SHA256 of payload using Telr secret key
// Use Node built-in crypto — no extra package needed
import crypto from 'crypto';
const sig = crypto.createHmac('sha256', process.env.TELR_SECRET).update(rawBody).digest('hex');
```

---

## Phase 6 — Order Management

### 6.1 Order Model: `api/models/Order.js`
```js
{
  orderNumber:     String,     // Auto: "AM-" + Date.now() suffix
  userId:          ObjectId,   // ref: User
  items: [{
    productId:     ObjectId,
    productName:   String,
    image:         String,
    price:         Number,     // price at time of purchase (snapshot)
    qty:           Number,
  }],
  deliveryAddress: AddressSchema,  // snapshot of address at checkout
  subtotal:        Number,
  shippingCost:    Number,
  discount:        Number,
  couponCode:      String,
  vat:             Number,
  total:           Number,
  paymentMethod:   { type: String, default: 'card' },
  paymentStatus:   { type: String, enum: ['pending','paid','failed','refunded'], default: 'pending' },
  paymentRef:      String,     // Telr transaction reference
  orderStatus: {
    type: String,
    enum: ['placed','confirmed','processing','shipped','out_for_delivery','delivered','cancelled'],
    default: 'placed'
  },
  trackingNumber:  String,
  trackingUrl:     String,
  statusHistory: [{ status: String, note: String, updatedAt: Date }],
  estimatedDelivery: Date,
  cancelReason:    String,
  isDeleted:       { type: Boolean, default: false },
}, { timestamps: true }
```

### 6.2 Order Routes: `api/routes/orderRoutes.js`
| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/api/orders` | Customer | Place order (after payment initiated) |
| GET | `/api/orders/my` | Customer | My orders list |
| GET | `/api/orders/my/:id` | Customer | Order detail |
| POST | `/api/orders/:id/cancel` | Customer | Cancel if `placed` or `confirmed` |
| GET | `/api/orders` | Admin | All orders, filter by status/date |
| GET | `/api/orders/:id` | Admin | Full order detail |
| PUT | `/api/orders/:id/status` | Admin | Change status → triggers push notification |
| PUT | `/api/orders/:id/tracking` | Admin | Add tracking number + URL |

### 6.3 Stock Deduction Logic (in `orderController.js`)
```js
// On order placed (after payment confirmed via webhook):
for (const item of order.items) {
  await Product.findByIdAndUpdate(item.productId, {
    $inc: { quantity: -item.qty }
  });
}
// On order cancelled:
for (const item of order.items) {
  await Product.findByIdAndUpdate(item.productId, {
    $inc: { quantity: +item.qty }
  });
}
```

### 6.4 Customer Order Pages
```
client/src/pages/customer/
  MyOrders.jsx      // List: order number, date, status badge, total, "View" button
  OrderDetail.jsx   // Items, address, pricing breakdown, status timeline, tracking link
```

### 6.5 Order Status Timeline Component
```
client/src/components/OrderTimeline.jsx
// Visual steps: Placed → Confirmed → Processing → Shipped → Delivered
// Active step highlighted, grey for future steps
// Pure Tailwind, no library
```

---

## Phase 7 — Web Push Notifications

### 7.1 Backend Setup (`web-push` package)
```bash
npm install web-push
```
```js
// Generate VAPID keys ONCE:
// npx web-push generate-vapid-keys
// Store in .env: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_EMAIL
```

### 7.2 Push Routes: `api/routes/pushRoutes.js`
| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/api/push/subscribe` | Customer | Save push subscription to User doc |
| DELETE | `/api/push/unsubscribe` | Customer | Remove subscription |

### 7.3 Push Trigger Utility: `api/utils/sendPush.js`
```js
import webpush from 'web-push';

export async function notifyCustomer(user, title, body, url = '/my-orders') {
  if (!user.pushSubscription) return;
  const payload = JSON.stringify({ title, body, url });
  await webpush.sendNotification(user.pushSubscription, payload).catch(() => {});
}
```

**When to trigger:**
| Event | Notification |
|---|---|
| Order placed | "Order #AM-XXXX placed! We'll confirm shortly." |
| Status → confirmed | "Your order is confirmed and being prepared." |
| Status → shipped | "Your order is on the way! Track: [link]" |
| Status → delivered | "Your order has been delivered. Enjoy!" |
| Order cancelled | "Order #AM-XXXX has been cancelled." |

### 7.4 Frontend Push Registration
```js
// client/src/utils/pushManager.js
// Ask permission → get subscription → POST /api/push/subscribe
// Called once after customer logs in
```
```
// public/sw.js  (service worker — required for push)
self.addEventListener('push', e => {
  const data = e.data.json();
  self.registration.showNotification(data.title, {
    body: data.body,
    icon: '/logo.png',
    data: { url: data.url }
  });
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  clients.openWindow(e.notification.data.url);
});
```

> [!NOTE]
> Register the service worker in `client/src/main.jsx`. The `sw.js` file goes in `client/public/` so Vite serves it at the root.

---

## Phase 8 — Shipping Configuration (Admin)

### 8.1 Shipping Config Model: `api/models/ShippingConfig.js`
```js
{
  emiratesCosts: {
    'Abu Dhabi':       { type: Number, default: 25 },
    'Dubai':           { type: Number, default: 15 },
    'Sharjah':         { type: Number, default: 20 },
    'Ajman':           { type: Number, default: 20 },
    'Umm Al Quwain':  { type: Number, default: 30 },
    'Ras Al Khaimah': { type: Number, default: 30 },
    'Fujairah':        { type: Number, default: 35 },
  },
  freeDeliveryThreshold: { type: Number, default: 200 }, // AED
  vatRate:               { type: Number, default: 5 },   // percentage
  estimatedDays: {
    'Abu Dhabi':       { min: 2, max: 4 },
    'Dubai':           { min: 1, max: 2 },
    'Sharjah':         { min: 1, max: 2 },
    'Ajman':           { min: 2, max: 3 },
    'Umm Al Quwain':  { min: 2, max: 4 },
    'Ras Al Khaimah': { min: 2, max: 4 },
    'Fujairah':        { min: 3, max: 5 },
  },
  // singleton document — always fetch the first (and only) doc
}
```

### 8.2 Admin Shipping UI
```
client/src/pages/admin/ShippingConfig.jsx
```
- Table with 7 rows (one per Emirate) — inline editable cost + delivery days
- Free delivery threshold input
- VAT rate input
- Save button → PUT `/api/admin/shipping-config`

---

## Phase 9 — Hero / Homepage Config (Admin)

### 9.1 Hero Config Model: `api/models/HomeConfig.js`
```js
{
  heroSlides: [{
    desktopImage: String,  // uploaded via multer (existing upload)
    mobileImage:  String,
    title:        String,
    subtitle:     String,
    ctaText:      String,
    ctaLink:      String,
    order:        Number,
    isActive:     Boolean,
  }],
  announcementBar: {
    text:            String,
    isActive:        Boolean,
    bgColor:         String,  // hex
    textColor:       String,
  },
  // singleton document
}
```

### 9.2 Admin Hero Config UI
```
client/src/pages/admin/HeroConfig.jsx
```
- List slides with up/down reorder buttons (no drag-drop library needed)
- Each slide: image preview, title, subtitle, CTA, active toggle, delete
- Add new slide button
- Announcement bar section at bottom

### 9.3 Frontend Hero — update `Home.jsx`
- Fetch `/api/home-config` on mount
- Render slides using existing **Swiper** (already installed)
- Render announcement bar (replace existing `HeaderMarquee` or feed into it)

---

## Phase 10 — Admin: User Management

### 10.1 Admin User Routes: (add to `adminRoutes.js`)
| Method | Route | Description |
|---|---|---|
| GET | `/api/admin/users` | All users, paginated, search by email/name |
| GET | `/api/admin/users/:id` | User detail + their orders |
| PUT | `/api/admin/users/:id/toggle` | Block / Unblock user |

### 10.2 Admin Users Page
```
client/src/pages/admin/UsersManagement.jsx
```
- Table: Name, Email, Phone, Joined date, Total orders, Status badge
- Search bar (client-side filter)
- Block/Unblock toggle
- Click row → User detail drawer (orders, addresses)

---

## Phase 11 — Admin Dashboard (Upgrade)

### New stats cards in `Dashboard.jsx`:
```
Today's Revenue (AED)  |  New Orders  |  Registered Users  |  Pending Orders
```

### Add to existing AdminSidebar.jsx (new links):
```
👥 Customers
📦 Orders
🏷️ Coupons
🚚 Shipping Config
🏠 Hero Config
```

---

## Updated `api/index.js` — New Routes to Register
```js
import userRoutes       from "./routes/userRoutes.js";
import orderRoutes      from "./routes/orderRoutes.js";
import paymentRoutes    from "./routes/paymentRoutes.js";
import shippingRoutes   from "./routes/shippingRoutes.js";
import homeConfigRoutes from "./routes/homeConfigRoutes.js";
import couponRoutes     from "./routes/couponRoutes.js";
import pushRoutes       from "./routes/pushRoutes.js";

app.use("/api/auth",          userRoutes);
app.use("/api/orders",        orderRoutes);
app.use("/api/payment",       paymentRoutes);
app.use("/api/shipping",      shippingRoutes);
app.use("/api/home-config",   homeConfigRoutes);
app.use("/api/coupon",        couponRoutes);
app.use("/api/push",          pushRoutes);
// /api/admin already registered — extend its controller for user mgmt
```

---

## Updated `App.jsx` — New Routes

```jsx
// Auth
<Route path="/login"    element={<Login />} />
<Route path="/register" element={<Register />} />

// Customer protected
<Route path="/cart"      element={<CustomerRoute><Cart /></CustomerRoute>} />
<Route path="/checkout"  element={<CustomerRoute><Checkout /></CustomerRoute>} />
<Route path="/my-orders" element={<CustomerRoute><MyOrders /></CustomerRoute>} />
<Route path="/my-orders/:id" element={<CustomerRoute><OrderDetail /></CustomerRoute>} />
<Route path="/profile"   element={<CustomerRoute><Profile /></CustomerRoute>} />
<Route path="/order-success" element={<CustomerRoute><OrderSuccess /></CustomerRoute>} />

// Admin protected (extend PrivateRoute, check adminToken)
<Route path="/admin/orders"        element={<PrivateRoute><OrdersManagement /></PrivateRoute>} />
<Route path="/admin/orders/:id"    element={<PrivateRoute><AdminOrderDetail /></PrivateRoute>} />
<Route path="/admin/users"         element={<PrivateRoute><UsersManagement /></PrivateRoute>} />
<Route path="/admin/coupons"       element={<PrivateRoute><CouponsManagement /></PrivateRoute>} />
<Route path="/admin/shipping"      element={<PrivateRoute><ShippingConfig /></PrivateRoute>} />
<Route path="/admin/hero"          element={<PrivateRoute><HeroConfig /></PrivateRoute>} />
```

---

## Complete New Files Summary

```
api/
  models/
    User.js              ← NEW
    Order.js             ← NEW
    Coupon.js            ← NEW
    ShippingConfig.js    ← NEW
    HomeConfig.js        ← NEW
  controllers/
    userController.js    ← NEW
    orderController.js   ← NEW
    paymentController.js ← NEW
    couponController.js  ← NEW
    shippingController.js ← NEW
    homeConfigController.js ← NEW
  routes/
    userRoutes.js        ← NEW
    orderRoutes.js       ← NEW
    paymentRoutes.js     ← NEW
    couponRoutes.js      ← NEW
    shippingRoutes.js    ← NEW
    homeConfigRoutes.js  ← NEW
    pushRoutes.js        ← NEW
  middleware/
    auth.js              ← MODIFY (add verifyCustomer export)
    rateLimit.js         ← NEW (rate limit login attempts)
  utils/
    sendPush.js          ← NEW
    orderNumber.js       ← NEW (AM-XXXXXXXX generator)

client/
  public/
    sw.js                ← NEW (service worker for push)
  src/
    context/
      AuthContext.jsx    ← NEW
      CartContext.jsx    ← NEW
    utils/
      pricing.js         ← NEW (calcOrder: subtotal+shipping+VAT)
      pushManager.js     ← NEW (register push subscription)
    components/
      CustomerRoute.jsx  ← NEW
      CartDrawer.jsx     ← NEW
      AddressForm.jsx    ← NEW
      OrderTimeline.jsx  ← NEW
      OrderStatusBadge.jsx ← NEW
    pages/
      auth/
        Login.jsx        ← NEW
        Register.jsx     ← NEW
      customer/
        Profile.jsx      ← NEW
        MyOrders.jsx     ← NEW
        OrderDetail.jsx  ← NEW
      Cart.jsx           ← NEW
      Checkout.jsx       ← NEW
      OrderSuccess.jsx   ← NEW
      admin/
        OrdersManagement.jsx  ← NEW
        AdminOrderDetail.jsx  ← NEW
        UsersManagement.jsx   ← NEW
        CouponsManagement.jsx ← NEW
        ShippingConfig.jsx    ← NEW
        HeroConfig.jsx        ← NEW
    // MODIFY existing:
    App.jsx              ← add new routes
    components/Header.jsx ← add cart icon, user dropdown
    components/ProductCard.jsx ← add to cart button, out-of-stock
    components/AdminSidebar.jsx ← new nav links
    pages/Dashboard.jsx  ← new stats
    pages/Home.jsx       ← use HomeConfig API for hero
```

---

## Billing Summary Display (Checkout Right Panel)

```
┌─────────────────────────────────┐
│  Order Summary                  │
│─────────────────────────────────│
│  Subtotal              AED 180  │
│  Shipping (Dubai)      AED  15  │
│  Coupon (SAVE10)      -AED  18  │
│  VAT (5%)              AED   8.85│
│─────────────────────────────────│
│  Total                 AED 185.85│
│                                 │
│  🎉 Add AED 20 more for FREE    │
│     delivery!                   │  ← shown if below threshold
│                                 │
│  [   Pay with Card   ]          │
└─────────────────────────────────┘
```

---

## Recommended Build Order

```mermaid
flowchart LR
    S1["1. Auth\n(User model + Login/Register)"] --> S2["2. Cart\n(Context + Drawer + Cart page)"]
    S2 --> S3["3. Checkout\n(Address + Pricing calc)"]
    S3 --> S4["4. Payment\n(Telr integration)"]
    S4 --> S5["5. Orders\n(Place + Track + Admin)"]
    S5 --> S6["6. Push\n(Web Push notifications)"]
    S5 --> S7["7. Coupons\n(Admin + Checkout apply)"]
    S5 --> S8["8. Shipping Config\n(Admin panel)"]
    S5 --> S9["9. Hero Config\n(Admin panel)"]
    S5 --> S10["10. User Mgmt\n(Admin panel)"]
    S6 --> S11["11. UI Polish\n(Dashboard stats + Modern cards)"]
    S7 --> S11
    S8 --> S11
    S9 --> S11
    S10 --> S11
```

| Phase | Effort |
|---|---|
| 1 — Auth | 2 days |
| 2 — Cart | 1 day |
| 3 — Checkout | 2 days |
| 4 — Payment (Telr) | 1–2 days |
| 5 — Orders | 2 days |
| 6 — Web Push | 0.5 day |
| 7 — Coupons | 1 day |
| 8 — Shipping Config | 0.5 day |
| 9 — Hero Config | 0.5 day |
| 10 — User Management | 1 day |
| 11 — UI Polish | 2 days |
| **Total** | **~14 days** |

---

> [!NOTE]
> **What to decide before starting:**
> 1. **Payment gateway:** Telr or PayTabs? (Both UAE-native, AED settlement) — get API credentials ready
> 2. **Free delivery threshold:** Default AED 200? (admin can change anytime)
> 3. **VAPID email** for web push (just your business email)
> 4. **Card payment test mode** — both gateways have sandbox environments
