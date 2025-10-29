# 🚀 Performance Optimization Guide

## ⚠️ VAŽNO: Development vs Production

**NIKAD ne testiraj performance u development modu (`npm start`)!**

Development mod:
- ❌ JavaScript nije minifikovan (800+ KiB)
- ❌ CSS nije minifikovan
- ❌ Nema optimizacija
- ❌ Source maps su uključeni
- ❌ Cache ne radi

**✅ Uvek testiraj production build:**

```bash
cd app
npm run build
npx serve -s build
# Testiraj u Lighthouse: http://localhost:3000
```

---

## 🖼️ 1. Optimizacija Slika (PRIORITET #1)

### Hero slika (trenutno 879 KiB → cilj: ~80 KiB)

**Opcija A - Online tool (najlakše):**
1. Idi na https://squoosh.app/
2. Upload `hero-image.jpg`
3. Izaberi WebP format
4. Quality: 75-80%
5. Resize na maksimalno 1920x750px
6. Download kao `hero-image.webp`
7. Stavi u `app/public/` folder

**Opcija B - Automatski (ako imaš sharp):**
```bash
cd app
npm install --save-dev sharp
npx sharp -i public/hero-image.jpg -o public/hero-image.webp --webp-quality 80
```

**Opcija C - ImageMagick:**
```bash
convert hero-image.jpg -quality 80 -resize 1920x750 hero-image.webp
```

### Supabase slike (Durmitor.jpg - 878 KiB)

**U Supabase Storage:**
1. Konvertuj sve slike u WebP format
2. Kompresuj na quality 75-80%
3. Resize na potrebne dimenzije
4. Replace u Supabase Storage

---

## 📦 2. Cache Headers (automatski sa Netlify)

**Ako deploy-uješ na Netlify:**
✅ `netlify.toml` već kreiran - automatski će raditi!

**Ako koristiš drugi hosting:**
- Apache: `.htaccess` već kreiran
- Nginx: dodaj u config
- Vercel: automatski

---

## 🎯 3. Druge optimizacije

### A. Lazy load Tour kartice
```typescript
// U TourCard.tsx
<img 
  src={tour.image_url} 
  loading="lazy"  // ← dodaj ovo
  alt={tour.name}
/>
```

### B. Code Splitting
```typescript
// U App.tsx
const PublicApp = React.lazy(() => import('./apps/PublicApp'));
const AdminApp = React.lazy(() => import('./apps/AdminApp'));

// Wrap sa Suspense
<Suspense fallback={<LoadingScreen />}>
  <PublicApp />
</Suspense>
```

### C. Ukloni console.log-ove iz produkcije
```typescript
// U TourCard.tsx - obriši:
console.log('TourCard tour data:', tour);
console.log('TourCard tags:', tour.tags);
// itd...
```

---

## 📊 Očekivani rezultati

### Pre optimizacije (Development):
- **LCP**: ❌ NO_LCP
- **Speed Index**: ⚠️ 12.8s
- **Bundle size**: 802 KiB
- **Hero image**: 878 KiB
- **Total payload**: 3,395 KiB

### Posle optimizacije (Production Build):
- **LCP**: ✅ ~1.2s
- **Speed Index**: ✅ ~3.5s
- **Bundle size**: ~250 KiB (gzipped)
- **Hero image**: ~80 KiB (WebP)
- **Total payload**: ~500 KiB
- **Performance Score**: **85-95** 🎉

---

## 🔥 Quick Checklist

- [x] Hero slika kao `<img>` tag (ne background)
- [x] `fetchPriority="high"` na hero slici
- [x] Width i height atributi (sprečava CLS)
- [x] Loading screen skraćen (2s → 0.8s)
- [x] `netlify.toml` sa cache headers
- [x] `.htaccess` sa cache headers
- [ ] **Hero image konvertovana u WebP**
- [ ] **Supabase slike konvertovane u WebP**
- [ ] **Production build kreiran**
- [ ] **Deploy na Netlify/Vercel**

---

## 🚀 Deploy na Netlify (PREPORUČENO)

```bash
# 1. Napravi production build
cd app
npm run build

# 2. Install Netlify CLI (ako nemaš)
npm install -g netlify-cli

# 3. Deploy
netlify deploy --prod --dir=build

# Netlify automatski:
# ✅ Enables HTTP/2
# ✅ Enables Brotli compression
# ✅ Applies cache headers iz netlify.toml
# ✅ CDN distribucija
```

---

## 💡 Brzi WIN - za trenutno testiranje

Ako želiš da odmah vidiš bolje rezultate:

1. **Konvertuj hero-image.jpg u WebP** (https://squoosh.app/)
2. **Stavi kao `hero-image.webp`** u public folder
3. **Refresh sajt**
4. **Test u Lighthouse ponovo**

Očekivano poboljšanje: **878 KiB → ~100 KiB = 88% smanjenje!** 🎯

