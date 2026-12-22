# 📋 StockEase — Final Year Project Viva Q&A Guide

> **Project:** StockEase — Smart Real-Time Inventory & Sales Management System  
> **Institution:** Walchand Institute of Technology, Solapur  
> **Tech Stack:** React 18 + TypeScript + Vite | Firebase (Firestore, Auth, Storage) | Node.js + Express + Nodemailer | Tailwind CSS + shadcn/ui

---

## 📑 Table of Contents

1. [Project Overview & General](#1-project-overview--general)
2. [Frontend & React Architecture](#2-frontend--react-architecture)
3. [UI/UX Design](#3-uiux-design)
4. [Database (Firebase Firestore)](#4-database-firebase-firestore)
5. [Authentication & Security](#5-authentication--security)
6. [Backend & REST API](#6-backend--rest-api)
7. [State Management & Data Flow](#7-state-management--data-flow)
8. [Key Features — Deep Dive](#8-key-features--deep-dive)
9. [Testing & Error Handling](#9-testing--error-handling)
10. [Deployment](#10-deployment)
11. [Performance & Optimization](#11-performance--optimization)
12. [Future Scope & Limitations](#12-future-scope--limitations)

---

## 1. Project Overview & General

### Q: What is StockEase?
**A:** StockEase is a full-stack, real-time inventory and sales management web application. It helps local businesses track stock, record sales, generate invoices, manage suppliers, and visualize analytics — all synced in real-time across devices using Firebase Firestore.

### Q: What problem does StockEase solve?
**A:** Small/medium businesses often rely on manual registers or spreadsheets, leading to errors, stock-outs, and no visibility into trends. StockEase digitizes the entire workflow — from adding inventory → processing sales → auto-generating invoices → viewing analytics — eliminating human error and providing real-time insights.

### Q: What is the motivation behind choosing this project?
**A:** Local shops around Solapur still use pen-and-paper. We wanted to build an affordable, cloud-based, zero-installation solution accessible from any browser/device, with role-based access so shop owners (admins) and employees can collaborate securely.

### Q: What is the scope of the project?
**A:** The scope includes: inventory CRUD with CSV import/export, POS-style sales with cart, GST/discount calculations, PDF invoice generation, WhatsApp/Email invoice sharing, supplier management, stock alerts, activity logging, analytics dashboards, role-based access (admin/employee), and system settings with database backup.

### Q: What SDLC methodology did you follow?
**A:** We followed the **Agile (Iterative) model** — building features incrementally across 4 versions, getting feedback after each sprint, and refining the UI/UX and functionality iteratively.

### Q: Who are the target users?
**A:** Small-to-medium retail shop owners (as Admin) and their employees. The admin manages full configuration, user roles, analytics; employees handle day-to-day sales and inventory updates.

---

## 2. Frontend & React Architecture

### Q: What frontend technologies did you use and why?
**A:**
| Technology | Purpose |
|---|---|
| **React 18** | Component-based SPA with virtual DOM for fast UI updates |
| **TypeScript** | Static typing for fewer bugs and better IDE support |
| **Vite** | Lightning-fast dev server with HMR (Hot Module Replacement) |
| **React Router DOM v6** | Client-side routing for SPA navigation |
| **TanStack React Query** | Server-state caching & data synchronization |
| **Recharts** | Interactive charts (Bar, Pie) for analytics/dashboard |
| **React Hook Form + Zod** | Performant form handling with schema-based validation |

### Q: How is the project folder structured?
**A:**
```
src/
├── components/     → Reusable UI components (Sidebar, Navbar, Route guards)
│   └── ui/         → shadcn/ui primitives (Button, Dialog, Toast, etc.)
├── context/        → React Contexts (AuthContext, ThemeContext)
├── hooks/          → Custom hooks (use-mobile, use-toast)
├── lib/            → Firebase init, utility functions
├── pages/          → 18 page components (Dashboard, Inventory, Sales, etc.)
├── services/       → Business logic (analytics, reports, invoices, activity log)
├── styles/         → Global CSS
├── types/          → TypeScript interfaces (InventoryItem, Transaction)
└── App.tsx         → Root component with all routes
```

### Q: How does routing work?
**A:** We use `react-router-dom` v6 with three route categories:
- **Public routes:** `/`, `/features`, `/about`, `/contact`, `/login`, `/register`
- **Protected routes** (any authenticated user): `/dashboard`, `/inventory`, `/sales`, `/reports`, `/stock-alerts`, `/suppliers`
- **Admin-only routes:** `/users`, `/analytics`, `/settings`, `/activity-log`

Route guards are implemented via `<ProtectedRoute>` and `<AdminRoute>` wrapper components.

### Q: How does ProtectedRoute work?
**A:** It reads `currentUser` from `AuthContext`. If the user is not logged in, it renders `<Navigate to="/login" />`. While auth state is loading, it shows a spinner. This prevents unauthorized access to dashboard pages.

### Q: How does AdminRoute differ from ProtectedRoute?
**A:** AdminRoute checks `userData.role === 'admin'` from Firestore. If the user is authenticated but NOT an admin, they're redirected to `/dashboard` (not login). This enforces role-based access control on the frontend.

### Q: Why Vite instead of Create React App (CRA)?
**A:** Vite uses native ES modules and esbuild for development, making cold starts ~10x faster than CRA's Webpack. It also supports TypeScript, JSX, and HMR out of the box with minimal config. The build tool uses Rollup for optimized production bundles.

### Q: How does the Vite proxy work?
**A:** In `vite.config.ts`, we configured a proxy: any request to `/api/*` on the dev server (port 8080) is forwarded to `http://localhost:3001` (our Express server). This avoids CORS issues during development.

```ts
proxy: {
  "/api": { target: "http://localhost:3001", changeOrigin: true }
}
```

---

## 3. UI/UX Design

### Q: What UI component library did you use?
**A:** We used **shadcn/ui** — a collection of accessible, unstyled Radix UI primitives that we styled with Tailwind CSS. This gives us full control over design while maintaining accessibility (ARIA attributes, keyboard navigation).

### Q: What is Tailwind CSS and why did you choose it?
**A:** Tailwind is a utility-first CSS framework. Instead of writing separate CSS files, we compose styles directly in JSX using utility classes like `bg-slate-50`, `rounded-xl`, `shadow-sm`. This speeds up development and ensures consistency. We extended it with a custom `stockease` color palette (50–900 shades).

### Q: How did you implement the design system?
**A:** We use CSS custom properties (HSL-based) defined in `index.css` for theming tokens (`--primary`, `--background`, `--border`, etc.) and Tailwind maps these via `tailwind.config.ts`. The `class-variance-authority` library handles component variants.

### Q: How is the layout structured for dashboard pages?
**A:** Every protected page is wrapped in `<DashboardLayout>`, which provides:
1. A `<SidebarProvider>` context for collapse/expand state
2. An `<AppSidebar>` with grouped navigation (Main, Inventory, Admin)
3. A responsive `<main>` content area with container padding
4. A mobile-responsive sticky top bar with swipe gesture support

### Q: How did you make the app responsive/mobile-friendly?
**A:** Multiple strategies:
- Tailwind responsive prefixes (`md:`, `lg:`) for breakpoint-based layouts
- Custom `useIsMobile()` hook detecting viewport width ≤ 768px
- Collapsible sidebar on mobile with swipe gesture support (`useSwipeGesture`)
- Mobile card layouts that replace desktop grid/table views
- Sticky mobile top bar that stays in document flow (no overlap)

### Q: What is the primary brand color?
**A:** `#006194` (a deep professional blue) used consistently across the sidebar active state, buttons, links, chart colors, and accent elements.

---

## 4. Database (Firebase Firestore)

### Q: Why did you choose Firebase Firestore?
**A:** Firestore is a NoSQL cloud database with **real-time listeners** (`onSnapshot`), meaning any data change is instantly pushed to all connected clients without polling. It also provides built-in authentication, security rules, and scales automatically — ideal for a project that needs real-time sync.

### Q: What are the main Firestore collections?
**A:**
| Collection | Purpose | Key Fields |
|---|---|---|
| `users` | User profiles & roles | `email`, `role` (admin/employee), `createdAt` |
| `inventory` | Product catalogue | `name`, `sku`, `category`, `price`, `costPrice`, `quantity`, `reorderLevel` |
| `sales` | Transaction records | `customerName`, `items[]`, `subtotal`, `discount`, `vatAmount`, `total`, `paymentMethod`, `timestamp` |
| `suppliers` | Supplier directory | `name`, `contact`, `email`, `products` |
| `userSettings` | Per-user preferences | `businessInfo`, `preferences`, `businessHours`, `database` |
| `backups` | Backup history records | `userId`, `timestamp`, `status`, `size`, `records` |
| `activityLog` | Audit trail | `action`, `userEmail`, `userRole`, `targetName`, `timestamp` |

### Q: How do you achieve real-time data sync?
**A:** Using Firestore's `onSnapshot()` listener. For example, in the Dashboard:
```ts
onSnapshot(collection(db, "inventory"), (snapshot) => {
  setInventoryCount(snapshot.size);
});
```
Whenever any user adds/edits/deletes an inventory item, all connected clients instantly see the updated count — no page refresh needed.

### Q: What are Firestore Security Rules?
**A:** They control who can read/write data at the document level. Our rules enforce:
- Authenticated users can read/write their own user document
- Any authenticated user can read all user docs (for admin user management)
- `inventory`, `sales`, `suppliers` require authentication (`request.auth != null`)
- Only admins can modify other users' roles (checked via `get()` on the admin's user doc)
- Password reset allows unauthenticated updates only for password-related fields

### Q: Is Firestore SQL or NoSQL? What's the difference?
**A:** Firestore is **NoSQL (document-oriented)**. Data is stored as JSON-like documents inside collections (not tables with rows/columns). It's schema-less — each document can have different fields. This provides flexibility but requires careful data modeling. There are no JOINs; related data is either embedded or fetched separately.

### Q: How do you handle data relationships?
**A:** We use a **denormalized** approach. Sale documents embed the items array directly (with name, price, quantity) rather than referencing inventory IDs. This makes reads fast (single document fetch) at the cost of some data duplication — a standard NoSQL trade-off.

### Q: What indexing does Firestore use?
**A:** Firestore automatically indexes every field in every document (single-field indexes). For compound queries (e.g., `where("timestamp", ">=", startDate)` + `orderBy("timestamp")`), Firestore creates **composite indexes** automatically or prompts you to create them.

---

## 5. Authentication & Security

### Q: How is authentication implemented?
**A:** Using **Firebase Authentication** (email/password provider). The flow:
1. **Register:** `createUserWithEmailAndPassword()` creates a Firebase Auth user, then we store role/email in a `users/{uid}` Firestore document.
2. **Login:** `signInWithEmailAndPassword()` validates credentials. On success, `onAuthStateChanged()` listener fires in `AuthContext`, fetching the user's Firestore profile (role).
3. **Logout:** `signOut()` clears the session.

### Q: How does the AuthContext work?
**A:** It's a React Context that wraps the entire app. On mount, it sets up an `onAuthStateChanged` listener. When auth state changes (login/logout), it:
1. Sets `currentUser` (Firebase User object)
2. Fetches `userData` from Firestore (`users/{uid}`) including the `role` field
3. Provides `{ currentUser, userData, isLoading }` to all child components via `useAuth()` hook

### Q: What are the two user roles?
**A:**
- **Admin:** Full access — can manage users, view analytics, access settings, delete inventory, view activity logs, import CSV
- **Employee:** Limited access — can add/edit inventory, process sales, view reports, but cannot delete items, manage users, or access admin settings

### Q: How is password security handled?
**A:** Multiple layers:
- **Client-side validation:** Minimum 8 chars, uppercase, lowercase, special character (enforced via regex rules in Register page)
- **Firebase Auth:** Handles password hashing (bcrypt) server-side — we never store plaintext passwords
- **Forgot Password:** Uses Firebase's `sendPasswordResetEmail()` which sends a secure, time-limited reset link

### Q: Can multiple admins exist?
**A:** No. During registration, if a user selects "Admin" role, we query Firestore for existing admin users. If one exists, registration is blocked with "Only one admin is allowed in the system." This is enforced via `checkAdminExists()`.

### Q: How do you prevent unauthorized API access?
**A:** Two layers:
1. **Frontend:** Route guards (`ProtectedRoute`, `AdminRoute`) prevent UI access
2. **Firestore Rules:** Server-side rules enforce `request.auth != null` for all data collections. Even if someone bypasses the UI, Firestore rejects unauthenticated requests.

---

## 6. Backend & REST API

### Q: What backend do you have and what does it do?
**A:** A lightweight **Node.js + Express** server (in `/server`) that handles the Contact Us form. It uses **Nodemailer** to send emails via Gmail SMTP. This is the only custom backend — all other data operations go directly to Firebase.

### Q: What are the API endpoints?

| Method | Endpoint | Purpose | Auth Required |
|---|---|---|---|
| `POST` | `/api/contact` | Sends contact form email to admin + auto-reply to sender | No |
| `GET` | `/api/health` | Health check — returns `{ status: "ok", time: "..." }` | No |

### Q: How does the `/api/contact` endpoint work?
**A:** Step-by-step:
1. Receives `{ name, email, subject, message }` in request body
2. Validates all fields are present + email format via regex
3. Sends a styled HTML email to the business owner (SMTP_TO)
4. Sends an auto-reply confirmation email to the sender
5. Returns `{ success: true }` or appropriate error

### Q: How is Nodemailer configured?
**A:** It creates a transporter using Gmail SMTP:
```js
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
});
```
The `SMTP_PASS` is a **Gmail App Password** (16-char code), not the actual Gmail password. On startup, `transporter.verify()` checks the SMTP connection.

### Q: What middleware does the Express server use?
**A:**
- `express.json()` — Parses JSON request bodies
- `cors()` — Allows requests from `localhost:8080`, `localhost:5173`, `localhost:3000`
- `dotenv` — Loads environment variables from the root `.env` file

### Q: Why not use Firebase Cloud Functions instead of Express?
**A:** Cloud Functions require a paid Firebase plan (Blaze) for outbound network requests (like sending emails). A self-hosted Express server is free and gives us full control. For a student project, this is more practical and cost-effective.

### Q: Is this a RESTful API?
**A:** Yes, it follows REST principles: stateless requests, HTTP methods (GET/POST), JSON responses, and meaningful status codes (200, 400, 500). However, it's minimal — most data operations use Firebase SDK directly from the client.

---

## 7. State Management & Data Flow

### Q: How do you manage state in the application?
**A:** We use a layered approach:
1. **React Context API** — Global state: `AuthContext` (user/role), `ThemeContext` (light mode)
2. **Component-level `useState`** — Local UI state (form fields, modals, filters)
3. **Firestore `onSnapshot` listeners** — Real-time server state (inventory, sales, analytics)
4. **TanStack React Query** — Available for caching but primarily we use Firestore's real-time listeners

### Q: Why not Redux?
**A:** Redux would be overkill for this project. Our global state is minimal (auth + theme). Firestore's `onSnapshot` already provides reactive data updates. React Context + useState handles everything cleanly without boilerplate.

### Q: How does data flow from Firestore to UI?
**A:**
```
Firestore Collection → onSnapshot listener (useEffect) → setState → Component re-render
```
Example: When a sale is processed, the `sales` collection updates → the Dashboard's `onSnapshot` fires → `totalRevenue` state updates → the KPI card re-renders with new value. All automatic, no manual refresh.

### Q: How do you handle cleanup of listeners?
**A:** Every `onSnapshot` returns an `unsubscribe` function. We call it in the `useEffect` cleanup:
```ts
useEffect(() => {
  const unsub = onSnapshot(collection(db, "inventory"), (snap) => { ... });
  return () => unsub(); // cleanup on unmount
}, []);
```

---

## 8. Key Features — Deep Dive

### Q: How does the Sales/POS system work?
**A:** The Sales page acts as a Point of Sale:
1. User selects items from inventory (dropdown), sets quantity, adds to cart
2. Enters customer details (name, phone, email)
3. Selects payment method (Cash/Online with UPI QR code)
4. Sets discount % and GST rate
5. Clicks "Complete Sale" which executes a **Firestore Transaction**:
   - Atomically checks inventory stock levels
   - Creates a sale document with all details
   - Decrements inventory quantities
   - Auto-generates PDF invoice
   - Sends invoice via WhatsApp (if phone provided) and Email (if email provided)

### Q: What is a Firestore Transaction and why do you use it?
**A:** A transaction is an atomic read-then-write operation. We use `runTransaction()` to ensure:
- Stock is checked BEFORE decrementing (prevents overselling)
- If two employees sell the same item simultaneously, one will retry
- Either ALL operations succeed or NONE do (atomicity)

### Q: How does invoice generation work?
**A:** We use **jsPDF** + **jspdf-autotable** to generate professional PDF invoices client-side:
- Custom branded header with company name and "INVOICE" badge
- From/To sections with company and customer details
- Auto-generated items table with prices and quantities
- Payment summary (subtotal, discount, GST, total)
- Footer with thank-you message
- Downloaded directly via browser's built-in download functionality

### Q: How does WhatsApp invoice sharing work?
**A:** We format the invoice as a WhatsApp-compatible message (using `*bold*` and `_italic_` markdown), encode it, and open `https://wa.me/{phone}?text={encodedMessage}`. This opens WhatsApp Web/app with the pre-filled invoice message.

### Q: How does the Analytics page work?
**A:** The Analytics page uses custom React hooks that wrap Firestore `onSnapshot` listeners:
- `useMonthlySalesData(timeRange)` — Monthly revenue bar chart
- `useCategoryData()` — Sales by product category (pie chart)
- `useProductPerformance()` — Revenue & profit per product
- `useDailySales()` — Last 7 days sales trend
- `useAnalyticsSummary(timeRange)` — KPI cards (total revenue, profit margin, avg order value)
- `usePaymentMethodData()` — Cash vs Online payment distribution

All data comes from real Firestore data — no mock/fake data.

### Q: How does the reporting and export system work?
**A:** The Reports page provides:
- **PDF Export:** Uses jsPDF with auto-table for formatted sales reports with summary, monthly data, top products, and transactions
- **Excel Export:** Uses the `xlsx` library to create multi-sheet workbooks (Summary, Monthly Sales, Top Products, Transactions) with formatted headers and column widths
- **CSV Export:** Available on Inventory and Sales pages for quick data dumps

### Q: What is the Activity Log?
**A:** An audit trail that records every significant action:
- Actions tracked: `product_added`, `product_edited`, `product_deleted`, `sale_created`, `supplier_added/edited/deleted`, `user_created/deleted`, `user_role_changed`, `settings_updated`
- Each entry stores: action type, user email, user role, target name, timestamp
- Implemented as fire-and-forget (`logActivity()` never throws — it silently fails to avoid blocking the main operation)
- Only visible to admins

### Q: How do Stock Alerts work?
**A:** The Stock Alerts page queries inventory where `quantity <= reorderLevel`. Each item has a configurable `reorderLevel` (default: 5). Items below this threshold appear with red warning badges both on the Stock Alerts page and inline in the Inventory table. The threshold is also configurable globally in Settings.

### Q: How does CSV Import work?
**A:** Admin-only feature on the Inventory page:
1. User uploads a `.csv` file
2. FileReader API reads it as text
3. Parser splits by lines, handles quoted fields, skips headers
4. Each valid row is written to Firestore as a new inventory document
5. Activity log records the bulk import

---

## 9. Testing & Error Handling

### Q: How do you handle errors?
**A:** Multiple strategies:
- **Toast notifications** (shadcn/ui Toaster + Sonner) for user-visible errors
- **try-catch blocks** around all Firebase operations and API calls
- **ErrorBoundary component** catches unhandled React rendering errors
- **Firebase env var validation** on startup — warns if any required key is missing
- **SMTP verification** on Express server start — logs if email credentials are invalid
- **Graceful fallbacks** — empty states shown when data is not available instead of crashes

### Q: How do you validate user input?
**A:**
- **Registration:** Password rules (8+ chars, uppercase, lowercase, special char) with real-time visual checklist
- **Contact form:** All fields required + email regex validation on both client and server
- **Inventory forms:** Number fields with type validation
- **Sales:** Cart must have items before processing; stock availability checked in transaction

### Q: Did you perform any testing?
**A:** We performed:
- **Manual testing** across Chrome, Firefox, Edge, and mobile browsers
- **Responsive testing** using browser DevTools device emulation
- **Firebase Emulator** for testing security rules
- **SMTP verification** — `transporter.verify()` on server startup
- **Edge case testing** — empty states, concurrent sales, network errors

---

## 10. Deployment

### Q: How is the project deployed?
**A:** Two-part deployment:
1. **Frontend (React):** Built with `npm run build` (produces static `dist/` folder) → Deployed to **Netlify** via CLI (`netlify deploy --prod --dir=dist`)
2. **Backend (Express):** Deployed to **Render.com** as a Node.js Web Service, reading from the `/server` directory in the GitHub repo

### Q: How are environment variables handled in production?
**A:**
- **Frontend (Firebase keys):** Vite bakes `VITE_*` env vars into the build at compile time. They're embedded in the static JS bundle — no need to set them on Netlify.
- **Backend (SMTP credentials):** Set as environment variables in Render's dashboard (never committed to Git).

### Q: How does the frontend communicate with the backend in production?
**A:** In development, Vite's proxy forwards `/api/*` to localhost:3001. In production, the frontend's `fetch()` call is updated to use the full Render URL: `https://stockease-api.onrender.com/api/contact`.

### Q: Is Firebase a deployment concern?
**A:** No — Firebase services (Firestore, Auth) are fully cloud-hosted by Google. The client SDK connects directly from the browser. No server deployment needed for database/auth. Firestore Security Rules are deployed via Firebase Console or CLI.

### Q: How do you handle CORS in production?
**A:** The Express server's CORS middleware is configured to allow requests from the deployed frontend domain. In development, it allows `localhost:8080`, `localhost:5173`, `localhost:3000`.

---

## 11. Performance & Optimization

### Q: How did you optimize the application?
**A:**
- **Vite + SWC:** Uses SWC (Rust-based compiler) instead of Babel for faster builds
- **Code splitting:** React lazy loading available; Vite auto-splits vendor chunks
- **Firestore long polling:** Configured `experimentalForceLongPolling` for reliable network-tab debugging
- **Component extraction:** Heavy form components (like `ItemDialogForm`) moved outside parent to prevent re-mount on every keystroke
- **Cleanup on unmount:** All `onSnapshot` listeners properly unsubscribed
- **Efficient re-renders:** Local state isolated per component; contexts only hold minimal global state

### Q: How do you handle large datasets?
**A:**
- **Pagination:** Sales transactions use client-side pagination (10 per page)
- **Time-range filtering:** Analytics and reports filter by week/month/quarter/year using Firestore `where()` clauses
- **Top-N queries:** Product performance limited to top 5 results
- **Search/Filter:** Client-side search + category filter dropdown on Inventory page

---

## 12. Future Scope & Limitations

### Q: What are the current limitations?
**A:**
- Single admin restriction (only one admin allowed)
- No offline support (requires internet for Firestore)
- No barcode/QR scanner integration for inventory
- Invoice PDF generated client-side (no server-side rendering)
- No multi-branch/multi-store support
- WhatsApp sharing opens WhatsApp Web (not direct API sending)

### Q: What future enhancements could be added?
**A:**
- **AI-powered demand forecasting** using sales history
- **Barcode scanner integration** for quick inventory lookup
- **Multi-branch support** with branch-wise analytics
- **Offline-first PWA** with Firestore offline persistence
- **Push notifications** for low stock alerts via Firebase Cloud Messaging
- **Supplier auto-reorder** system with email notifications
- **Multi-language support** (i18n)
- **Dark mode** with full Tailwind dark: variants
- **Mobile app** using React Native with shared business logic

### Q: How does this project differ from existing solutions like Zoho Inventory or QuickBooks?
**A:** StockEase is specifically designed for Indian small businesses:
- **Free & open-source** vs paid subscriptions
- **INR-first** with GST calculations built in
- **UPI QR code** payment integration
- **WhatsApp invoice sharing** (critical in Indian market)
- **Simpler UX** — no enterprise complexity
- **Real-time sync** across all devices without extra cost

### Q: What did you learn from this project?
**A:** Key learnings include:
- Full-stack development with React + Firebase + Node.js
- Real-time database architecture with NoSQL
- Role-based access control implementation
- Client-side PDF generation and file export
- REST API design with Express and Nodemailer
- Modern UI/UX design with component libraries
- Git version control and cloud deployment
- Agile development methodology

---

## Quick Reference — Technology Justification Table

| Technology | Category | Why We Chose It |
|---|---|---|
| React 18 | UI Library | Component-based, virtual DOM, huge ecosystem |
| TypeScript | Language | Type safety, better refactoring, IDE intellisense |
| Vite | Build Tool | 10x faster than CRA, native ESM, HMR |
| Firebase Auth | Authentication | Managed auth, email/password, password reset |
| Firestore | Database | Real-time sync, NoSQL flexibility, auto-scaling |
| Tailwind CSS | Styling | Utility-first, rapid prototyping, consistent design |
| shadcn/ui | Components | Accessible Radix primitives, full style control |
| Recharts | Charts | React-native charts, composable, responsive |
| jsPDF | PDF Generation | Client-side PDF, no server needed |
| xlsx | Excel Export | Multi-sheet workbooks from browser |
| Express | Backend | Minimal, fast, industry standard for Node.js |
| Nodemailer | Email | Reliable SMTP email sending from Node.js |
| Netlify | Frontend Hosting | Free tier, CLI deploy, CDN-backed |
| Render | Backend Hosting | Free tier, auto-deploy from GitHub |

---

*Generated for Final Year Project Viva Preparation — StockEase v4*
