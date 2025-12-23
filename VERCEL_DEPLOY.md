# 🚀 Vercel Deployment Guide

## Project Structure

- **Frontend**: `app/` folder (React application)
- **Backend**: `server/` folder (Express server)
- **API Wrapper**: `api/index.js` (Serverless function for Vercel)

## 📋 Configuration

### 1. Files Created/Modified:

- ✅ `vercel.json` - Vercel configuration
- ✅ `api/index.js` - Serverless wrapper for Express backend
- ✅ `app/package.json` - Added `vercel-build` script

### 2. Environment Variables in Vercel

In the Vercel dashboard, add the following environment variables:

**Backend (serverless function):**

- `SUPABASE_URL` - Your Supabase URL
- `SUPABASE_SERVICE_ROLE_KEY` - Your Supabase service role key
- `FRONTEND_URL` - **The URL where your frontend is deployed on Vercel**
  - This is used for CORS configuration (backend needs to know which domains are allowed)
  - **⚠️ Important:** You can deploy WITHOUT this first, then add it after you see your deployment URL
  - **How to get it:**
    1. **Option 1 (Recommended):** Deploy first without `FRONTEND_URL`, then:
       - Check your Vercel dashboard for the deployment URL (e.g., `https://nature-adventure-camp.vercel.app`)
       - Add it as `FRONTEND_URL` environment variable
       - Redeploy (or it will auto-redeploy on next push)
    2. **Option 2:** If you know your Vercel project name, the URL pattern is: `https://your-project-name.vercel.app`
    3. **Option 3:** Leave it empty for first deploy - backend will use `"*"` (allows all domains) as fallback, then add it later for security
  - **Example:** If your Vercel project is named "nature-adventure-camp", the URL would be `https://nature-adventure-camp.vercel.app`
  - **Note:** If you have a custom domain, use that instead (e.g., `https://yourdomain.com`)

**Frontend (build time):**

- `REACT_APP_SUPABASE_URL` - Your Supabase URL
- `REACT_APP_SUPABASE_ANON_KEY` - Your Supabase anon key
- `REACT_APP_GEMINI_API_KEY` - Your Gemini API key (if you use it)

### 3. Build Settings in Vercel

1. **Root Directory**: Leave empty (uses project root)
2. **Build Command**: Vercel will automatically use `vercel-build` from `app/package.json`
3. **Output Directory**: `app/build` (automatically detected)

### 4. Deploy Process

**First Deployment (without FRONTEND_URL):**

1. Push code to GitHub/GitLab/Bitbucket
2. Connect repository to Vercel
3. Add environment variables (you can skip `FRONTEND_URL` for now):
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `REACT_APP_SUPABASE_URL`
   - `REACT_APP_SUPABASE_ANON_KEY`
   - `REACT_APP_GEMINI_API_KEY` (if needed)
4. Deploy - Vercel will automatically:
   - Install dependencies from `app/` and `server/`
   - Build frontend (`npm run build` in `app/`)
   - Create serverless function from `api/index.js`
   - Deploy everything

**After First Deployment:**

5. Check your Vercel dashboard - you'll see your deployment URL (e.g., `https://nature-adventure-camp.vercel.app`)
6. Add `FRONTEND_URL` environment variable with that URL
7. Redeploy (or push a new commit to trigger auto-redeploy)

**Note:** The backend will work without `FRONTEND_URL` (it uses `"*"` as fallback), but it's less secure. Adding it restricts CORS to only your domain.

## 🔍 Troubleshooting

### Problem: "No entrypoint found"

- ✅ Solution: Created `api/index.js` which serves as entry point for serverless functions

### Problem: API routes not working

- Check if environment variables are set in Vercel dashboard
- Check if all dependencies are installed (Vercel automatically installs from `app/` and `server/`)

### Problem: Frontend not loading

- Check if `app/build` folder was created after build
- Check `vercel.json` routes configuration

## 📝 Notes

- Backend is converted to a serverless function (`api/index.js`)
- Original `server/server.js` can still be used for local development
- All API calls go through `/api/*` routes
- Frontend is served as static files from `app/build`

## 🔐 About FRONTEND_URL

The `FRONTEND_URL` environment variable is used in the CORS configuration of your backend (`api/index.js`):

```javascript
cors({
  origin: process.env.NODE_ENV === "production"
    ? process.env.FRONTEND_URL || "*"  // Uses FRONTEND_URL in production
    : ["http://localhost:3000", ...],  // Allows localhost in development
})
```

**Why it's important:**

- In production, your backend needs to know which domain is allowed to make API requests
- This prevents unauthorized websites from accessing your API (security feature)
- Without it set correctly, you'll get CORS errors when frontend tries to call backend

**Setting it up:**

1. Deploy your project to Vercel first
2. Copy the deployment URL from Vercel dashboard (e.g., `https://nature-adventure-camp.vercel.app`)
3. Add it as `FRONTEND_URL` in Vercel's environment variables
4. Redeploy for changes to take effect
