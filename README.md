# ZEENAH STUDIOS — Luxury Fashion Store

A responsive luxury-fashion storefront with a separate admin panel, built with **pure HTML, CSS and Vanilla JavaScript** and powered by **Node.js, Express and MongoDB**. The Express server serves the static storefront, so one server runs both the public website and admin panel.

## Included

### Customer storefront
- Premium editorial layout with ivory / black / beige styling and responsive mobile layout.
- Light and dark themes (saved in the browser).
- Auto-rotating hero carousel with previous / next controls and multiple admin-managed slides.
- Animated offer announcement ticker; admin can add multiple rotating offer lines.
- Category tiles generated from product categories.
- Product catalogue, search, category filters, price sorting, product details and quick add.
- Shopping bag with quantity controls, checkout form and PIN-code validation on the server.
- WhatsApp order handoff and Razorpay online checkout (requires gateway credentials).
- Promotional / ad cards controlled by admin.

### Admin panel
- Separate admin login using JWT + bcrypt.
- Overview with order, revenue, product and low-stock metrics.
- Create, edit and delete products; manage prices, category, stock, featured flag and image URLs.
- View orders and update order status.
- Manage the announcement offer ticker, promotional cards / ads and hero carousel slides.
- Configure WhatsApp number, delivery fees, free-delivery threshold and serviceable PIN codes.
- Light / dark theme works in both panels.

## Requirements
- Node.js 20+
- MongoDB Atlas or local MongoDB

## Run locally

1. Open a terminal in `server`.
2. Copy `.env.example` to `.env` and fill in your MongoDB connection string and secure admin credentials.
3. Install and start the server:

```bash
cd server
npm install
cp .env.example .env
# Edit .env before continuing
npm run seed:admin
npm run dev
```

4. Open **http://localhost:5000** for the storefront.
5. Open **http://localhost:5000/#admin** for the admin panel.

The same Express server serves the HTML/CSS/JS client and `/api` routes. No React, Vite or client build step is required.

## Environment variables

Required:
- `MONGODB_URI` — MongoDB Atlas connection string or local database URI.
- `JWT_SECRET` — long, random secret used to sign admin tokens.
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` — initial admin account, used by `npm run seed:admin`.
- `WHATSAPP_NUMBER` — business WhatsApp number including country code, digits only (example format: `91XXXXXXXXXX`). You can override this from Admin → Store settings.

Optional online payment:
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`

If Razorpay credentials are blank, WhatsApp checkout remains available and online checkout displays a configuration message. Use Razorpay test keys while testing. Never put the Key Secret in frontend JavaScript or share your `.env` file. Switch to live keys only after completing your payment provider's business verification and testing the full payment/refund flow.

## Product and campaign images

The admin product editor supports up to 8 image uploads per product. Hero slides and promotional cards support direct image uploads too (JPEG, PNG, WEBP and GIF; 8 MB per image). Image URLs are also accepted. Uploaded files are stored in `server/uploads`; for production, use a managed image service (Cloudinary / S3) and persistent storage.

## Security / deployment notes
- Admin routes require a bearer token; passwords are hashed with bcrypt.
- Payment signatures are checked server-side and payment amount/status is verified with Razorpay before saving a paid order.
- Serve production traffic over HTTPS, configure a strong `JWT_SECRET`, set a production MongoDB user with least privilege, restrict CORS, back up MongoDB, and add published privacy / shipping / returns policies before launch.
- The demo newsletter form only shows a confirmation message; connect an email marketing provider before collecting subscriptions.
- Product reviews, customer account routes and coupon API from the starter backend remain available as API groundwork; their full customer-facing screens are not part of this vanilla-JS storefront release.

## Main structure

```text
zeenah-studios/
  client/
    index.html
    styles.css
    app.js
  server/
    src/
      config/
      middleware/
      models/
      routes/
    uploads/
    .env.example
```
