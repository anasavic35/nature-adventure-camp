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

- React (Vite + TypeScript)
- Supabase (database & storage)
- Netlify (hosting & CI/CD)
- CSS Modules / Custom design system
- Figma for UI/UX design

---

## 🧑‍💻 Run Locally

If you want to run the project locally, follow these steps:

```bash
# 1️⃣ Clone the repository
git clone https://github.com/anasavic35/nature-adventure-camp.git
cd nature-adventure-camp

# 2️⃣ Install dependencies
npm install

# 3️⃣ Create your .env file
# In the project root, create a file named .env and add your environment variables:
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
# Optional APIs
VITE_GEMINI_API_KEY=your_gemini_key
# (You can find your Supabase credentials in your Supabase Dashboard → Project Settings → API.)

# 4️⃣ Start the development server
npm run dev
# The app will run at http://localhost:5173 by default.

# 🏗️ Build for Production
# To create an optimized build for deployment:
npm run build

# To preview the production build locally:
npm run preview

# 🧩 Environment & Deployment
# Main branch → Production site (Netlify auto-deploy)
# Develop branch → Preview site (for testing new features)

# Branch deploy links:
# Production: https://natureadventurecamp.netlify.app/
# Develop: https://develop--natureadventurecamp.netlify.app/
```
