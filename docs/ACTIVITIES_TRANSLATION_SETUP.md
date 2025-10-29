# 🎯 Activities Translation Setup

## Kako radi automatski prevod za Activities

Kada dodaš ili izmeniš aktivnost u admin panelu:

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
-- ACTIVITIES TABELA - Dodaj jezičke kolone

-- Name (naziv aktivnosti)
ALTER TABLE activities ADD COLUMN IF NOT EXISTS name_sr TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS name_bs TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS name_de TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS name_en TEXT;

-- Description (opis aktivnosti)
ALTER TABLE activities ADD COLUMN IF NOT EXISTS description_sr TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS description_bs TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS description_de TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS description_en TEXT;

-- Location (lokacija aktivnosti)
ALTER TABLE activities ADD COLUMN IF NOT EXISTS location_sr TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS location_bs TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS location_de TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS location_en TEXT;

-- Kopiraj postojeće podatke u srpske kolone
UPDATE activities SET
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

1. **Admin panel** → **Activities**
2. **Dodaj** novu aktivnost:
   - Naziv: "Rafting na Tari"
   - Opis: "Uzbudljiva rafting avantura na kristalno čistoj Tari."
   - Lokacija: "Kanjon Tare"
3. **Sačuvaj**
4. **Proveri Supabase**:
   - `name_sr`: "Rafting na Tari"
   - `name_de`: "Rafting auf der Tara"
   - `name_en`: "Rafting on the Tara"
   - (isto za `description_*` i `location_*`)
5. **Promeni jezik** na sajtu → Aktivnosti se prikazuju na tom jeziku

---

## ✅ Šta je ažurirano

### Backend (Admin)

- ✅ `app/src/pages/admin/Activities.tsx` - dodato auto-prevođenje pri dodavanju/izmeni

### Database

- ✅ Dodati SQL kolone za `name`, `description`, `location` (svako sa `_sr/_bs/_de/_en`)

---

## 🎯 Gotovo!

Activities se sada automatski prevode! 🚀

**Napomena:** Activities već koriste TourCard komponentu koja je prethodno ažurirana da prikazuje prevode, tako da će prevodi automatski raditi i na prikazu!
