# StockEase Full Deployment Guide

This guide outlines exactly how to deploy your Express API server to **Render** and your React Vite frontend to **Netlify** using your command line (CMD).

---

## PRE-REQUISITE: Update the Frontend API Call

Currently, your frontend sends emails by talking to `localhost:3001` via a Vite proxy. Once deployed, the frontend needs to talk directly to the remote Render URL.

Before doing any deployment, open `src/pages/ContactUs.tsx`, find the `fetch` command, and change it.

**Change from this:**
```javascript
const res = await fetch("/api/contact", {
```

**To this (we will get the exact URL from Render later):**
```javascript
// Example only. You MUST replace this with your actual Render URL later.
const res = await fetch("https://your-backend-name.onrender.com/api/contact", {
```

*(Note: Don't forget to push this change to GitHub before proceeding!)*

---

## PART 1: Deploy Backend to Render

Render doesn't require a special CMD tool — it deploys directly by reading your GitHub repository. Since you just pushed your code to GitHub, it's ready to go.

### 1. Create the Web Service
1. Go to [Render.com](https://render.com) and log in.
2. Click **New +** in the top right and select **Web Service**.
3. Select **"Build and deploy from a Git repository"**.
4. Connect your GitHub account and select your `StockEase-Final-Version` repository.

### 2. Configure the Backend Form
Fill out the deployment form exactly like this:
*   **Name:** `stockease-api` *(or any name you like)*
*   **Root Directory:** `server` *(CRITICAL: This tells Render to look inside your `server` folder, not the main folder)*
*   **Environment:** `Node`
*   **Build Command:** `npm install`
*   **Start Command:** `node index.js`

### 3. Add Environment Variables
Scroll down to the **Environment Variables** section. Click "Add Environment Variable" and securely add your email credentials (copy them from your local `.env` file):

*   `SMTP_HOST` = `smtp.gmail.com`
*   `SMTP_PORT` = `465`
*   `SMTP_USER` = `your-email@gmail.com`
*   `SMTP_PASS` = `[Your 16-character App Password]`

### 4. Deploy!
1. Click **Create Web Service**.
2. Wait a few minutes. You will see a terminal log running.
3. Once it says **"Live"**, copy the URL at the top left (e.g., `https://stockease-api.onrender.com`).
4. **Important**: Go back to your frontend `ContactUs.tsx` file on your PC, paste this exact url in the `fetch` command, and save the file.

---

## PART 2: Deploy Frontend to Netlify via CMD

We will deploy the frontend entirely through your terminal using the Netlify CLI.

### 1. Install Netlify CLI Globally
Open a new CMD window anywhere and run:
```cmd
npm install netlify-cli -g
```

### 2. Build Your Production Code
Navigate your CMD into the main `stockease` folder (where your `vite.config.ts` is) and run the build command. This bundles your React app into highly optimized static files.
```cmd
npm run build
```
*(This will generate a new folder called `dist` inside your project)*

### 3. Login to Netlify via CMD
Link your terminal to your Netlify account:
```cmd
netlify login
```
*(This will pop open a web browser. Click the "Authorize" button to grant your CMD access).*

### 4. Deploy to Production
Now, deploy the optimized `dist` folder:
```cmd
netlify deploy --prod --dir=dist
```

### 5. Follow the On-Screen Prompts
The terminal will ask you a few quick questions:
1.  **"What would you like to do?"** -> Use arrow keys to select `Create & configure a new site` and hit Enter.
2.  **"Team?"** -> Select your personal team/name.
3.  **"Site name"** -> Type a custom name like `stockease-portal` or just leave it blank to get a random one.

### 🎉 You are Live!
The Netlify CLI will upload your files. At the end, it will spit out a **Website URL**. Click it, and you'll see your live application on the internet!

---

> **💡 Note about Firebase Environment Variables:**  
> Because Vite bundles your app during `npm run build`, your `VITE_FIREBASE_...` keys from your `.env` file are automatically permanently baked into the `dist` folder! You do NOT need to manually add the Firebase environment variables to the Netlify dashboard. It just works.
