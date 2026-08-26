# Kaushik Portfolio — Vercel + MongoDB Atlas

This package is ready for a free Vercel deployment with MongoDB Atlas Free.

## Project structure

- `index.html` — portfolio
- `api/contact.js` — Vercel serverless API that stores contact-form submissions in MongoDB
- `package.json` — MongoDB dependency
- `.env.example` — environment-variable template

## MongoDB Atlas

1. Create a MongoDB Atlas account and a Free cluster.
2. Create a database user.
3. In **Network Access**, allow connections from Vercel. For the simplest setup, Atlas can use `0.0.0.0/0`; use a strong random database password and keep the URI only in Vercel Environment Variables.
4. Copy the Atlas connection string.

## Vercel

1. Push this folder to GitHub.
2. Import the repository into Vercel.
3. Add these Environment Variables in **Project → Settings → Environment Variables**:
   - `MONGODB_URI` = your Atlas connection string
   - `MONGODB_DB` = `portfolio`
4. Redeploy.

The contact form already posts to `/api/contact`, so no local server is required.
