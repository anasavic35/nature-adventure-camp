# 🎉 BESPLATNO Rešenje - Google Gemini API

## ✅ Prebačeno sa ChatGPT na Gemini!

**Google Gemini API je potpuno BESPLATAN!**

- ✅ 0 dinara mesečno
- ✅ 60 zahteva/minut (više nego dovoljno)
- ✅ Odličan kvalitet prevoda
- ✅ Brz

---

## 🚀 Setup (2 minuta)

### KORAK 1: Dobij besplatan Gemini API ključ

1. **Otvori:** https://aistudio.google.com/app/apikey
2. **Uloguj se** sa Google nalogom (ako nisi već)
3. **Klikni "Create API Key"** (plavo dugme)
4. **Kopiraj API ključ** (počinje sa `AIza...`)

### KORAK 2: Dodaj ključ u .env

1. **Otvori:** `app/.env`
2. **Zameni** ovu liniju:
   ```
   REACT_APP_GEMINI_API_KEY=tvoj-gemini-api-kljuc-ovde
   ```
   Sa:
   ```
   REACT_APP_GEMINI_API_KEY=AIzaSy... (tvoj pravi ključ)
   ```
3. **Sačuvaj** fajl

### KORAK 3: Pokreni SQL migracije

1. **Idi na Supabase:** https://supabase.com
2. **SQL Editor**
3. **Kopiraj ceo `database_migrations.sql`**
4. **Pokreni** (RUN)
5. Čekaj "Success"

### KORAK 4: Restartuj aplikaciju

```bash
cd app
npm start
```

### KORAK 5: Testiraj!

1. Uloguj se kao admin
2. Otvori FAQ
3. Dodaj novo pitanje (samo na srpskom)
4. Čekaj 2-3 sekunde
5. Gotovo! ✅

---

## 💰 Troškovi

**$0.00** - POTPUNO BESPLATNO! 🎉

Google daje:

- ✅ 1,500 zahteva dnevno (BESPLATNO)
- ✅ 60 zahteva/minut (BESPLATNO)
- ✅ Nema skrivenih troškova

---

## 🎯 Šta je promenjeno?

### Staro (ChatGPT):

- ❌ Koštalo bi ~$0.001 po FAQ
- ❌ Potrebna kartica

### Novo (Gemini):

- ✅ **POTPUNO BESPLATNO**
- ✅ Možda čak bolji kvalitet za srpski
- ✅ Bez kartice

---

## 📁 Promenjeni fajlovi:

1. **`app/src/lib/geminiTranslation.ts`** ← NOVI servis (Gemini umesto ChatGPT)
2. **`app/src/pages/admin/FAQ.tsx`** ← Sada koristi Gemini
3. **`app/.env`** ← Sada traži GEMINI API ključ

---

## ✅ Checklist:

- [ ] **Dobij Gemini API ključ** (1 min)
- [ ] **Dodaj u .env** (30 sek)
- [ ] **Pokreni SQL migracije** (1 min)
- [ ] **Restartuj aplikaciju** (30 sek)
- [ ] **Testiraj FAQ** (1 min)

**Ukupno: 4 minuta!** ⏱️

---

**Sve je besplatno! 🎉 Javi mi kada završiš!** 😊
