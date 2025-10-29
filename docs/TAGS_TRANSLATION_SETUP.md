# 🏷️ Tags Translation Setup

## Kako radi automatski prevod za Tags

Kada dodaš ili izmeniš tag u admin panelu:

1. **Unesi naziv** na **srpskom** (npr. "Planinarenje")
2. **Gemini AI automatski prevodi** na:
   - 🇧🇦 Bosanski (Latin)
   - 🇩🇪 Nemački
   - 🇬🇧 Engleski
3. **Sve se automatski čuva** u Supabase bazi
4. **Korisnici vide prevod** prema izabranom jeziku

---

## 📝 Koraci za setup

### 1️⃣ Pokreni SQL migraciju u Supabase

Otvori **Supabase** → **SQL Editor** → Nalepi i pokreni:

```sql
-- TAGS TABELA - Dodaj jezičke kolone
ALTER TABLE tags ADD COLUMN IF NOT EXISTS name_sr TEXT;
ALTER TABLE tags ADD COLUMN IF NOT EXISTS name_bs TEXT;
ALTER TABLE tags ADD COLUMN IF NOT EXISTS name_de TEXT;
ALTER TABLE tags ADD COLUMN IF NOT EXISTS name_en TEXT;

-- Kopiraj postojeće podatke u srpsku kolonu
UPDATE tags SET name_sr = COALESCE(name, name_sr)
WHERE name_sr IS NULL;
```

### 2️⃣ Restartuj aplikaciju

```bash
cd app
npm start
```

### 3️⃣ Testiraj

1. **Admin panel** → **Tags**
2. **Dodaj** novi tag (npr. "Planinarenje")
3. **Sačuvaj**
4. **Proveri Supabase**:
   - `name_sr`: "Planinarenje"
   - `name_bs`: "Planinarenje" (bosanski, skoro isto)
   - `name_de`: "Bergsteigen" (nemački)
   - `name_en`: "Hiking" (engleski)
5. **Promeni jezik** na sajtu → Tagovi se prikazuju na tom jeziku

---

## ✅ Šta je ažurirano

### Backend (Admin)

- ✅ `app/src/pages/admin/Tags.tsx` - dodato auto-prevođenje pri dodavanju/izmeni

### Frontend (Prikaz)

- ✅ `app/src/components/molecules/TourCard/TourCard.tsx` - prikazuje tagove prema izabranom jeziku

### Database

- ✅ Dodati SQL kolone: `name_sr`, `name_bs`, `name_de`, `name_en`

---

## 🎯 Gotovo!

Tagovi se sada automatski prevode i prikazuju na pravom jeziku! 🚀
