# 🌿 Nature Adventure Camp

Explore, book, and experience outdoor adventures.

A modern web platform for discovering and booking outdoor activities such as hiking, via ferrata, and climbing — designed with accessibility, performance, and clean UI in mind.

---

### 🚀 Production

🔗 [https://natureadventurecamp.netlify.app/](https://natureadventurecamp.netlify.app/)

### 🧪 Develop

🔗 [https://develop--natureadventurecamp.netlify.app/](https://develop--natureadventurecamp.netlify.app/)

---

## 🧰 Tech Stack

- **Frontend**: React (Create React App + TypeScript)
- **Backend**: Node.js + Express.js
- **Database**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage
- **Hosting**: Netlify (frontend) / Server hosting (backend)
- **UI**: CSS Modules / Custom design system
- **Design**: Figma for UI/UX design

---

## 🧑‍💻 Run Locally

If you want to run the project locally, follow these steps:

### Backend Setup

```bash
# 1️⃣ Navigate to server directory
cd server

# 2️⃣ Install dependencies
npm install

# 3️⃣ Create .env file
# Copy .env.example to .env and fill in your Supabase credentials:
cp .env.example .env

# Edit .env and add:
# SUPABASE_URL=https://your-project.supabase.co
# SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
# PORT=5000

# 4️⃣ Start the backend server
npm run dev
# Server will run at http://localhost:5000
```

### Frontend Setup

```bash
# 1️⃣ Navigate to app directory (in a new terminal)
cd app

# 2️⃣ Install dependencies
npm install

# 3️⃣ Create .env file
# Copy .env.example to .env:
cp .env.example .env

# Edit .env and add:
# REACT_APP_API_URL=http://localhost:5000/api

# 4️⃣ Start the development server
npm start
# App will run at http://localhost:3000
```

### 🏗️ Build for Production

**Backend:**
```bash
cd server
NODE_ENV=production npm start
```

**Frontend:**
```bash
cd app
npm run build
# The backend server will serve the built files in production mode
```

### 📚 Migration Guide

For detailed information about the backend migration and API endpoints, see [BACKEND_MIGRATION.md](./BACKEND_MIGRATION.md).

### 🧩 Environment & Deployment

- **Main branch** → Production site
- **Develop branch** → Preview site (for testing new features)

**Note**: The application now requires a backend server. See BACKEND_MIGRATION.md for deployment options.
**Develop link:**  
👉 Develop: https://develop--natureadventurecamp.netlify.app/
