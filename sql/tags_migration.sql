-- ========================================
-- TAGS TABELA - Dodaj jezičke kolone
-- ========================================

-- Dodaj nove kolone za name (naziv oznake)
ALTER TABLE tags ADD COLUMN IF NOT EXISTS name_sr TEXT;
ALTER TABLE tags ADD COLUMN IF NOT EXISTS name_bs TEXT;
ALTER TABLE tags ADD COLUMN IF NOT EXISTS name_de TEXT;
ALTER TABLE tags ADD COLUMN IF NOT EXISTS name_en TEXT;

-- Kopiraj postojeće podatke u srpsku kolonu
UPDATE tags SET name_sr = COALESCE(name, name_sr)
WHERE name_sr IS NULL;

-- Proveri rezultate
SELECT id, name_sr, name_bs, name_de, name_en 
FROM tags 
LIMIT 10;

