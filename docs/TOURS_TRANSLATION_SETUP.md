# 🏔️ Tours Translation Setup

## Kako radi automatski prevod za Tours

Kada dodaš ili izmeniš turu u admin panelu:

1. **Unesi podatke** na **srpskom** (naziv, opis, lokaciju)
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
-- TOURS TABELA - Dodaj jezičke kolone

-- Name (naziv ture)
ALTER TABLE tours ADD COLUMN IF NOT EXISTS name_sr TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS name_bs TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS name_de TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS name_en TEXT;

-- Description (opis ture)
ALTER TABLE tours ADD COLUMN IF NOT EXISTS description_sr TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS description_bs TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS description_de TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS description_en TEXT;

-- Location (lokacija ture)
ALTER TABLE tours ADD COLUMN IF NOT EXISTS location_sr TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS location_bs TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS location_de TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS location_en TEXT;

-- Kopiraj postojeće podatke u srpske kolone
UPDATE tours SET
  name_sr = COALESCE(name, name_sr),
  description_sr = COALESCE(description, description_sr),
  location_sr = COALESCE(location, location_sr)
WHERE name_sr IS NULL OR description_sr IS NULL OR location_sr IS NULL;
```

### 2️⃣ Restartuj aplikaciju

```bash
cd app
npm start
```

### 3️⃣ Testiraj

1. **Admin panel** → **Tours**
2. **Dodaj** novu turu:
   - Naziv: "Uspon na Durmitor"
   - Opis: "Trodnevna planinska avantura sa vodičem."
   - Lokacija: "Nacionalni park Durmitor"
3. **Sačuvaj**
4. **Proveri Supabase**:
   - `name_sr`: "Uspon na Durmitor"
   - `name_de`: "Aufstieg zum Durmitor"
   - `name_en`: "Ascent to Durmitor"
   - (isto za `description_*` i `location_*`)
5. **Promeni jezik** na sajtu → Ture se prikazuju na tom jeziku

---

## ✅ Šta je ažurirano

### Backend (Admin)

- ✅ `app/src/pages/admin/Tours.tsx` - dodato auto-prevođenje pri dodavanju/izmeni

### Database

- ✅ Dodati SQL kolone za `name`, `description`, `location` (svako sa `_sr/_bs/_de/_en`)

---

## 🎯 Gotovo!

Tours se sada automatski prevode! 🚀

**Napomena:** Tours već koriste TourCard komponentu koja je prethodno ažurirana da prikazuje prevode, tako da će prevodi automatski raditi i na prikazu!
