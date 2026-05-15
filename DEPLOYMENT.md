# 🚀 Deployment Guide - EventPass Pro

This project is now production-ready. Follow these steps to deploy the application.

## 1. Prerequisites
- **Database**: Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
- **Backend Hosting**: [Render](https://render.com/), [Railway](https://railway.app/), or [DigitalOcean](https://www.digitalocean.com/).
- **Frontend Hosting**: [Vercel](https://vercel.com/) (Recommended for Next.js).

---

## 2. Backend Deployment (Node.js/Express)
1. Push the code to a GitHub repository.
2. Connect the repository to your hosting provider (e.g., Render).
3. **Environment Variables**: Set the following in your hosting provider's dashboard:
   - `MONGODB_URI`: Your MongoDB Atlas connection string.
   - `JWT_SECRET`: A long random string for security.
   - `PORT`: `5000` (or as provided by host).
   - `NODE_ENV`: `production`
4. **Build Command**: `npm install && npm run build` (if using TS) or just `npm install`.
5. **Start Command**: `node dist/index.js` (after build) or `npm start`.

---

## 3. Frontend Deployment (Next.js)
1. Push the `frontend` folder to GitHub.
2. Connect the repo to **Vercel**.
3. **Environment Variables**:
   - `NEXT_PUBLIC_API_URL`: The URL of your deployed backend (e.g., `https://your-api.onrender.com`).
4. **Build Settings**:
   - Framework Preset: `Next.js`
   - Build Command: `npm run build`
   - Output Directory: `.next`

---

## 4. Final Verification
- Ensure `NEXT_PUBLIC_API_URL` in the frontend matches the actual backend URL.
- Verify that the MongoDB Atlas IP Whitelist includes `0.0.0.0/0`.
- Check the console for any hydration or CORS errors.

---

## 🛠 Tech Stack Summary
- **Frontend**: Next.js 15+, Tailwind CSS, Framer Motion, Lucide Icons.
- **Backend**: Node.js, Express, TypeScript, JWT.
- **Database**: MongoDB (Mongoose).

---
**Happy Deploying!** 🎊
