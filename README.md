# 📦 StockEase

> A Smart, Real-Time Inventory & Sales Management System

StockEase is a modern, full-stack inventory management platform built to streamline the tracking of stock over a real-time database. With a premium and responsive user interface, it provides deep analytics, seamless reporting, invoice generation, and secure authentication. Originally developed at the Walchand Institute of Technology, Solapur.

## ✨ Features

- **📊 Real-Time Inventory Tracking:** Leverage the power of Firebase Firestore to keep stock counts perfectly synced in real-time across all devices.
- **📈 Advanced Analytics:** Visualize stock trends and financial insights using interactive charts powered by Recharts.
- **📄 Comprehensive Reports:** Instantly export critical business reports and data tables into both **PDF** (`jspdf`) and **Excel** (`xlsx`) formats.
- **🧾 Instant Invoicing:** Built-in invoice generation workflows for faster billing and checkout.
- **🔐 Secure Authentication:** Full Firebase Authentication, including secure login, registration, and email-based password recovery.
- **🎨 Premium UI/UX:** Developed using the shadcn/ui component library, fully styled with Tailwind CSS, and optimized for mobile/desktop responsiveness.
- **📬 Built-in Contact API:** A dedicated local Express server with Nodemailer handles responsive contact forms directly to your business email.

## 🛠️ Tech Stack

**Frontend Architecture:**

1. **Core:** [React 18](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vitejs.dev/)
1. **Styling:** [Tailwind CSS](https://tailwindcss.com/)
1. **UI Components:** [shadcn/ui](https://ui.shadcn.com/), [Radix UI](https://www.radix-ui.com/), [Lucide React](https://lucide.dev/)
1. **Forms & Validation:** [React Hook Form](https://react-hook-form.com/), [Zod](https://zod.dev/)
1. **Data & Charts:** [Recharts](https://recharts.org/), TanStack React Query

**Backend & Cloud Services:**

- **Database & Auth:** [Firebase v10](https://firebase.google.com/) (Firestore, Storage, Authentication)
- **Local Server:** [Node.js](https://nodejs.org/), [Express](https://expressjs.com/), [Nodemailer](https://nodemailer.com/)

---

## 🚀 Getting Started

Follow the instructions below to set up StockEase locally for development or testing down your repository.

### Prerequisites

Ensure you have the following installed on your local machine:

- [Node.js](https://nodejs.org/) (v16.14.0 or above)
- `npm` or `yarn` packaging tool
- A Firebase project set up in the [Firebase Console](https://console.firebase.google.com/)

### 1. Clone the Repository

```bash
git clone https://github.com/Meghraj2004/StockEase-Final-Version.git
cd StockEase-Final-Version
```

### 2. Environment Variables configuration

Create a `.env` file at the root of the project with your Firebase configuration and SMTP configuration (for your local node server). Follow this template:

```env
# FIREBASE CREDENTIALS
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id

# LOCAL API SERVER (NODEMAILER EXPRESS SERVER)
# Used for /api/contact logic
PORT=3001
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_gmail_or_smtp_user
SMTP_PASS=your_app_password
SMTP_FROM=your_sender_address
SMTP_TO=your_receiver_address
```

### 3. Install & Run Frontend Client

From the root directory:

```bash
npm install
npm run dev
```

The Vite frontend will start on your localhost (usually `http://localhost:5173`).

### 4. Install & Run Backend Express API

To enable and run the `Contact` form submission capabilities, run the node backend in a separate terminal:

```bash
cd server
npm install
npm run dev # OR node index.js
```

The node server runs on `http://localhost:3001` to capture and forward emails. Ensure this runs concurrently with your Vite instance so API proxies resolve properly.

---

## 📸 Screenshots

> *You can add screenshots of your Dashboard, Invoices, Login state, and Analytics here.*
>
> `![Dashboard Screenshot](./path-to-screenshot.jpg)`
> `<img width="1918" height="930" alt="Screenshot 2026-04-25 101823" src="https://github.com/user-attachments/assets/4675991a-5313-4c50-ba0d-0de3bc03485f" />`
> `<img width="1899" height="847" alt="Screenshot 2026-04-25 095942" src="https://github.com/user-attachments/assets/ef4748a3-a97b-4a3a-8636-e8afe27aa67a" />`
> `<img width="1919" height="928" alt="Screenshot 2026-04-25 101920" src="https://github.com/user-attachments/assets/c010e740-d404-4eb4-af76-c381857522af" />`
> `<img width="1901" height="927" alt="Screenshot 2026-04-25 100254" src="https://github.com/user-attachments/assets/af12bdae-7347-4612-b954-60194335c2d7" />`
> `<img width="1900" height="926" alt="Screenshot 2026-04-25 100715" src="https://github.com/user-attachments/assets/7be12a3e-8184-4a75-a247-ff6ed61e9503" />`
> `<img width="1901" height="929" alt="Screenshot 2026-04-25 100702" src="https://github.com/user-attachments/assets/3d8303f5-0d25-4bd0-b7b3-653f34bc69ec" />`
> `<img width="1902" height="926" alt="Screenshot 2026-04-25 095958" src="https://github.com/user-attachments/assets/586aca71-7501-432f-81be-9035dd9535f5" />`
> `<img width="1919" height="930" alt="Screenshot 2026-04-25 101835" src="https://github.com/user-attachments/assets/385ec253-8f5d-4d76-8f88-06bdb7cd73bc" />`

<img width="1901" height="928" alt="Screenshot 2026-04-25 095931" src="https://github.com/user-attachments/assets/59ddeb5d-667e-4b25-8834-b051fe159053" />

---

## 📄 License & Credits

- Academic project developed at **Walchand Institute of Technology, Solapur**.
- Designed with high performance and premium styling specifications in mind to provide the smartest and easiest way to manage local business inventories.
