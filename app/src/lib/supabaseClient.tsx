import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://cwgekznovigxggktjtxr.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN3Z2Vrem5vdmlneGdna3RqdHhyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk0MDc2MzgsImV4cCI6MjA3NDk4MzYzOH0.PGUEHXqkh_850G5MEX_gVGSekEcPOIXUhlLAp51LX7U";

export const supabase = createClient(supabaseUrl, supabaseKey);
