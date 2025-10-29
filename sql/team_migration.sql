-- ========================================
-- TEAM TABELA - Dodaj jezičke kolone
-- ========================================

-- Dodaj nove kolone za description (opis člana tima)
ALTER TABLE team ADD COLUMN IF NOT EXISTS description_sr TEXT;
ALTER TABLE team ADD COLUMN IF NOT EXISTS description_bs TEXT;
ALTER TABLE team ADD COLUMN IF NOT EXISTS description_de TEXT;
ALTER TABLE team ADD COLUMN IF NOT EXISTS description_en TEXT;

-- Kopiraj postojeće podatke u srpsku kolonu
UPDATE team SET description_sr = COALESCE(description, description_sr)
WHERE description_sr IS NULL;

-- Proveri rezultate
SELECT id, nameSurname, description_sr, description_bs, description_de, description_en 
FROM team 
LIMIT 5;

