# 🌍 Complete Translation System - Master Guide

## Sistem automatskog prevođenja sa Google Gemini AI

Tvoj sajt sada ima **kompletan sistem automatskog prevođenja** za sve sekcije! 🎉

---

## 📋 Šta je implementirano

### ✅ Prevedene sekcije:

1. **FAQ** (Pitanja i odgovori)

   - `question_sr/bs/de/en`
   - `answer_sr/bs/de/en`

2. **Team** (Tim)

   - `description_sr/bs/de/en`
   - _Ime i slika se ne prevode_

3. **Tags** (Oznake)

   - `name_sr/bs/de/en`

4. **Activities** (Aktivnosti)

   - `name_sr/bs/de/en`
   - `description_sr/bs/de/en`
   - `location_sr/bs/de/en`

5. **Tours** (Ture)
   - `name_sr/bs/de/en`
   - `description_sr/bs/de/en`
   - `location_sr/bs/de/en`

---

## 🚀 Kako funkcioniše

### Admin panel:

1. Klijent unosi **samo na srpskom**
2. Gemini AI **automatski prevodi** na bosanski, nemački i engleski
3. Sve se **automatski čuva** u bazu

### Frontend:

1. Korisnik **menja jezik** (gore desno)
2. Sadržaj se **automatski prikazuje** na izabranom jeziku
3. **Fallback** na srpski ako prevod ne postoji

---

## 📝 SQL Migracije - Sve odjednom

Otvori **Supabase** → **SQL Editor** → Nalepi i pokreni:

```sql
-- ========================================
-- KOMPLETNE SQL MIGRACIJE ZA SVE TABELE
-- ========================================

-- 1. FAQ
ALTER TABLE faq ADD COLUMN IF NOT EXISTS question_sr TEXT;
ALTER TABLE faq ADD COLUMN IF NOT EXISTS question_bs TEXT;
ALTER TABLE faq ADD COLUMN IF NOT EXISTS question_de TEXT;
ALTER TABLE faq ADD COLUMN IF NOT EXISTS question_en TEXT;
ALTER TABLE faq ADD COLUMN IF NOT EXISTS answer_sr TEXT;
ALTER TABLE faq ADD COLUMN IF NOT EXISTS answer_bs TEXT;
ALTER TABLE faq ADD COLUMN IF NOT EXISTS answer_de TEXT;
ALTER TABLE faq ADD COLUMN IF NOT EXISTS answer_en TEXT;

UPDATE faq SET
  question_sr = COALESCE(question, question_sr),
  answer_sr = COALESCE(answer, answer_sr)
WHERE question_sr IS NULL OR answer_sr IS NULL;

-- 2. TEAM
ALTER TABLE team ADD COLUMN IF NOT EXISTS description_sr TEXT;
ALTER TABLE team ADD COLUMN IF NOT EXISTS description_bs TEXT;
ALTER TABLE team ADD COLUMN IF NOT EXISTS description_de TEXT;
ALTER TABLE team ADD COLUMN IF NOT EXISTS description_en TEXT;

UPDATE team SET description_sr = COALESCE(description, description_sr)
WHERE description_sr IS NULL;

-- 3. TAGS
ALTER TABLE tags ADD COLUMN IF NOT EXISTS name_sr TEXT;
ALTER TABLE tags ADD COLUMN IF NOT EXISTS name_bs TEXT;
ALTER TABLE tags ADD COLUMN IF NOT EXISTS name_de TEXT;
ALTER TABLE tags ADD COLUMN IF NOT EXISTS name_en TEXT;

UPDATE tags SET name_sr = COALESCE(name, name_sr)
WHERE name_sr IS NULL;

-- 4. ACTIVITIES
ALTER TABLE activities ADD COLUMN IF NOT EXISTS name_sr TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS name_bs TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS name_de TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS name_en TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS description_sr TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS description_bs TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS description_de TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS description_en TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS location_sr TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS location_bs TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS location_de TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS location_en TEXT;

UPDATE activities SET
  name_sr = COALESCE(name, name_sr),
  description_sr = COALESCE(description, description_sr),
  location_sr = COALESCE(location, location_sr)
WHERE name_sr IS NULL OR description_sr IS NULL OR location_sr IS NULL;

-- 5. TOURS
ALTER TABLE tours ADD COLUMN IF NOT EXISTS name_sr TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS name_bs TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS name_de TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS name_en TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS description_sr TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS description_bs TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS description_de TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS description_en TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS location_sr TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS location_bs TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS location_de TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS location_en TEXT;

UPDATE tours SET
  name_sr = COALESCE(name, name_sr),
  description_sr = COALESCE(description, description_sr),
  location_sr = COALESCE(location, location_sr)
WHERE name_sr IS NULL OR description_sr IS NULL OR location_sr IS NULL;
```

---

## 🔑 Gemini API Setup

API ključ je već konfigurisan u `app/.env`:

```
REACT_APP_GEMINI_API_KEY=AIzaSyBl4A4uxDAf9AR7s6q2EQeLK2UKIe0N24M
```

**Besplatno:**

- 15 zahteva po minuti
- 1 milion tokena dnevno
- Više nego dovoljno za tvoj sajt! 🎉

---

## 📂 Dokumentacija po sekcijama

- `GEMINI_SETUP.md` - Opšti setup za Gemini API
- `FAQ_TRANSLATION_SETUP.md` - FAQ specifično
- `TAGS_TRANSLATION_SETUP.md` - Tags specifično
- `TEAM_TRANSLATION_SETUP.md` - Team specifično (ako postoji)
- `ACTIVITIES_TRANSLATION_SETUP.md` - Activities specifično
- `TOURS_TRANSLATION_SETUP.md` - Tours specifično

---

## ✅ Fajlovi koji su ažurirani

### Admin Panels:

- ✅ `app/src/pages/admin/FAQ.tsx`
- ✅ `app/src/pages/admin/Team.tsx`
- ✅ `app/src/pages/admin/Tags.tsx`
- ✅ `app/src/pages/admin/Activities.tsx`
- ✅ `app/src/pages/admin/Tours.tsx`

### Display Components:

- ✅ `app/src/components/organisms/FAQSection/FAQSection.tsx`
- ✅ `app/src/components/molecules/TeamCard/TeamCard.tsx`
- ✅ `app/src/components/molecules/TourCard/TourCard.tsx`
- ✅ `app/src/pages/public/TourDetail.tsx`
- ✅ `app/src/pages/public/PublicAdventures.tsx`
- ✅ `app/src/components/organisms/ToursSection/ToursSection.tsx`
- ✅ `app/src/components/organisms/ActivitiesSection/ActivitiesSection.tsx`

### Translation Service:

- ✅ `app/src/lib/geminiTranslation.ts`

---

## 🎯 Kako koristiti

### 1. Pokreni SQL migracije (jednom)

Kopiraj SQL kod iznad i pokreni u Supabase SQL Editor.

### 2. Restartuj aplikaciju

```bash
cd app
npm start
```

### 3. Koristi admin panel

- Unesi sadržaj **samo na srpskom**
- Gemini će **automatski prevesti** na ostale jezike
- **Proveri Supabase** da vidiš prevode

### 4. Testiraj na sajtu

- **Promeni jezik** (gore desno)
- **Sve sekcije** bi trebalo da prikazuju prevedeni sadržaj

---

## 🐛 Troubleshooting

### Prevod ne radi?

1. Proveri da li je `REACT_APP_GEMINI_API_KEY` u `app/.env`
2. Restartuj aplikaciju (`npm start`)
3. Proveri console (F12) za greške

### Prevod se ne prikazuje?

1. Proveri da li su SQL migracije pokrenute
2. Proveri u Supabase Table Editor da li postoje `*_sr/_bs/_de/_en` kolone
3. Proveri da li prevodi postoje u bazi

### Gemini API greška?

- Proveri da li je API ključ validan na https://aistudio.google.com/app/apikey
- Proveri da li si prekoračio besplatni limit (malo verovatno)

---

## 🎉 Gotovo!

Tvoj sajt sada ima **kompletan automatski prevod** za sve sekcije! 🚀

Korisnici mogu da menjaju jezik i vide sadržaj na:

- 🇷🇸 Srpskom
- 🇧🇦 Bosanskom
- 🇩🇪 Nemačkom
- 🇬🇧 Engleskom

**Sve automatski, bez dodatnog rada!** ✨
