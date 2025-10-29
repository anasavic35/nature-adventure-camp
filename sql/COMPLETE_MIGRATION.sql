-- ========================================
-- KOMPLETNE SQL MIGRACIJE ZA SVE TABELE
-- POKRENI OVO U SUPABASE SQL EDITOR
-- ========================================

-- 1. FAQ TABELA
-- ========================================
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


-- 2. TEAM TABELA
-- ========================================
ALTER TABLE team ADD COLUMN IF NOT EXISTS description_sr TEXT;
ALTER TABLE team ADD COLUMN IF NOT EXISTS description_bs TEXT;
ALTER TABLE team ADD COLUMN IF NOT EXISTS description_de TEXT;
ALTER TABLE team ADD COLUMN IF NOT EXISTS description_en TEXT;

UPDATE team SET description_sr = COALESCE(description, description_sr)
WHERE description_sr IS NULL;


-- 3. TAGS TABELA
-- ========================================
ALTER TABLE tags ADD COLUMN IF NOT EXISTS name_sr TEXT;
ALTER TABLE tags ADD COLUMN IF NOT EXISTS name_bs TEXT;
ALTER TABLE tags ADD COLUMN IF NOT EXISTS name_de TEXT;
ALTER TABLE tags ADD COLUMN IF NOT EXISTS name_en TEXT;

UPDATE tags SET name_sr = COALESCE(name, name_sr)
WHERE name_sr IS NULL;


-- 4. ACTIVITIES TABELA
-- ========================================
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


-- 5. TOURS TABELA
-- ========================================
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


-- ========================================
-- GOTOVO! Proveri rezultate
-- ========================================

-- Proveri FAQ
SELECT id, question_sr, question_bs, question_de, question_en FROM faq LIMIT 3;

-- Proveri Team
SELECT id, nameSurname, description_sr, description_bs FROM team LIMIT 3;

-- Proveri Tags
SELECT id, name_sr, name_bs, name_de, name_en FROM tags LIMIT 5;

-- Proveri Activities
SELECT id, name_sr, name_bs, location_sr FROM activities LIMIT 3;

-- Proveri Tours
SELECT id, name_sr, name_bs, location_sr FROM tours LIMIT 3;

