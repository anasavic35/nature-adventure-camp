-- ========================================
-- MIGRACIJE ZA VIŠEJEZIČNU PODRŠKU
-- Automatski prevod preko ChatGPT API
-- ========================================

-- ========================================
-- 1. FAQ TABELA
-- ========================================

-- Dodaj nove kolone za pitanja (question)
ALTER TABLE faq ADD COLUMN IF NOT EXISTS question_sr TEXT;
ALTER TABLE faq ADD COLUMN IF NOT EXISTS question_bs TEXT;
ALTER TABLE faq ADD COLUMN IF NOT EXISTS question_de TEXT;
ALTER TABLE faq ADD COLUMN IF NOT EXISTS question_en TEXT;

-- Dodaj nove kolone za odgovore (answer)
ALTER TABLE faq ADD COLUMN IF NOT EXISTS answer_sr TEXT;
ALTER TABLE faq ADD COLUMN IF NOT EXISTS answer_bs TEXT;
ALTER TABLE faq ADD COLUMN IF NOT EXISTS answer_de TEXT;
ALTER TABLE faq ADD COLUMN IF NOT EXISTS answer_en TEXT;

-- Kopiraj postojeće podatke u srpske kolone (ako postoje stare kolone)
UPDATE faq SET 
  question_sr = COALESCE(question, question_sr),
  answer_sr = COALESCE(answer, answer_sr)
WHERE question_sr IS NULL OR answer_sr IS NULL;

-- OPCIONO: Obriši stare kolone NAKON što sve radi i testirano je
-- ALTER TABLE faq DROP COLUMN IF EXISTS question;
-- ALTER TABLE faq DROP COLUMN IF EXISTS answer;

-- ========================================
-- 2. TOURS TABELA
-- ========================================

-- Dodaj nove kolone za naziv (name)
ALTER TABLE tours ADD COLUMN IF NOT EXISTS name_sr TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS name_bs TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS name_de TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS name_en TEXT;

-- Dodaj nove kolone za opis (description)
ALTER TABLE tours ADD COLUMN IF NOT EXISTS description_sr TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS description_bs TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS description_de TEXT;
ALTER TABLE tours ADD COLUMN IF NOT EXISTS description_en TEXT;

-- Dodaj nove kolone za lokaciju (location)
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

-- ========================================
-- 3. TEAM TABELA
-- ========================================

-- Dodaj nove kolone za poziciju (position)
ALTER TABLE team ADD COLUMN IF NOT EXISTS position_sr TEXT;
ALTER TABLE team ADD COLUMN IF NOT EXISTS position_bs TEXT;
ALTER TABLE team ADD COLUMN IF NOT EXISTS position_de TEXT;
ALTER TABLE team ADD COLUMN IF NOT EXISTS position_en TEXT;

-- Dodaj nove kolone za biografiju (bio)
ALTER TABLE team ADD COLUMN IF NOT EXISTS bio_sr TEXT;
ALTER TABLE team ADD COLUMN IF NOT EXISTS bio_bs TEXT;
ALTER TABLE team ADD COLUMN IF NOT EXISTS bio_de TEXT;
ALTER TABLE team ADD COLUMN IF NOT EXISTS bio_en TEXT;

-- Kopiraj postojeće podatke u srpske kolone
UPDATE team SET 
  position_sr = COALESCE(position, position_sr),
  bio_sr = COALESCE(bio, bio_sr)
WHERE position_sr IS NULL OR bio_sr IS NULL;

-- NAPOMENA: Kolona 'name' ili 'nameSurname' ostaje ista - ime se ne prevodi

-- ========================================
-- 4. VALUES TABELA
-- ========================================

-- Dodaj nove kolone za naslov (title/value)
ALTER TABLE values ADD COLUMN IF NOT EXISTS title_sr TEXT;
ALTER TABLE values ADD COLUMN IF NOT EXISTS title_bs TEXT;
ALTER TABLE values ADD COLUMN IF NOT EXISTS title_de TEXT;
ALTER TABLE values ADD COLUMN IF NOT EXISTS title_en TEXT;

-- Dodaj nove kolone za opis (description)
ALTER TABLE values ADD COLUMN IF NOT EXISTS description_sr TEXT;
ALTER TABLE values ADD COLUMN IF NOT EXISTS description_bs TEXT;
ALTER TABLE values ADD COLUMN IF NOT EXISTS description_de TEXT;
ALTER TABLE values ADD COLUMN IF NOT EXISTS description_en TEXT;

-- Kopiraj postojeće podatke u srpske kolone
UPDATE values SET 
  title_sr = COALESCE(value, title_sr),
  description_sr = COALESCE(description, description_sr)
WHERE title_sr IS NULL OR description_sr IS NULL;

-- ========================================
-- 5. ACTIVITIES TABELA (ako postoji)
-- ========================================

-- Dodaj nove kolone za naziv (name)
ALTER TABLE activities ADD COLUMN IF NOT EXISTS name_sr TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS name_bs TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS name_de TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS name_en TEXT;

-- Dodaj nove kolone za opis (description)
ALTER TABLE activities ADD COLUMN IF NOT EXISTS description_sr TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS description_bs TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS description_de TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS description_en TEXT;

-- Kopiraj postojeće podatke u srpske kolone
UPDATE activities SET 
  name_sr = COALESCE(name, name_sr),
  description_sr = COALESCE(description, description_sr)
WHERE name_sr IS NULL OR description_sr IS NULL;

-- ========================================
-- PROVERA MIGRACIJA
-- ========================================

-- Proveri strukturu tabela nakon migracija:
-- SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'faq' ORDER BY column_name;
-- SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'tours' ORDER BY column_name;
-- SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'team' ORDER BY column_name;
-- SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'values' ORDER BY column_name;

-- ========================================
-- NAPOMENE
-- ========================================
--
-- 1. Prvo pokreni ove migracije u Supabase SQL editoru
-- 2. Testiraj sa admin panelom da sve radi
-- 3. Prevodi se dešavaju automatski preko ChatGPT API-ja
-- 4. Admin unosi SAMO na srpskom, ostali jezici se popunjavaju automatski
--
-- ========================================

