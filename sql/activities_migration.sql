-- ========================================
-- ACTIVITIES TABELA - Dodaj jezičke kolone
-- ========================================

-- Dodaj nove kolone za name (naziv aktivnosti)
ALTER TABLE activities ADD COLUMN IF NOT EXISTS name_sr TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS name_bs TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS name_de TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS name_en TEXT;

-- Dodaj nove kolone za description (opis aktivnosti)
ALTER TABLE activities ADD COLUMN IF NOT EXISTS description_sr TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS description_bs TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS description_de TEXT;
ALTER TABLE activities ADD COLUMN IF NOT EXISTS description_en TEXT;

-- Dodaj nove kolone za location (lokacija aktivnosti)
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

-- Proveri rezultate
SELECT id, name_sr, name_bs, name_de, name_en, location_sr 
FROM activities 
LIMIT 5;

