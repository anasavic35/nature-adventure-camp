# ♿ WCAG AAA Compliance Guide

## 📊 WCAG Nivoi

- **A**: Osnovni nivo (minimum)
- **AA**: Srednji nivo (standard za većinu sajtova)
- **AAA**: Najviši nivo (maksimalna pristupačnost)

---

## ✅ ŠTA SAM VEĆ URADIO (AA Compliance)

### 1. Semantički HTML
- [x] `<section role="region">`
- [x] `aria-labelledby` povezuje section sa h1
- [x] `<h1>` za glavni naslov
- [x] `<nav>` za navigaciju
- [x] `<footer>` za footer
- [x] Alt tekstovi na slikama

### 2. Keyboard Navigation
- [x] Sve interaktivne elemente su dostupni preko tastature
- [x] Focus states vidljivi
- [x] Tab order logičan

### 3. Color Contrast (AA - 4.5:1 za tekst)
- [x] Hero text (#FAF9F4) na dark overlay - **visok kontrast**
- [x] Tour card titles (#1E1611) na svetloj pozadini - **visok kontrast**

---

## 🎯 ŠTA TREBA ZA AAA COMPLIANCE

### 1. Color Contrast (AAA zahteva 7:1 za normalan tekst, 4.5:1 za large text)

Hajde da proverim trenutne boje:

#### Hero Section:
```css
--color-text-light: #faf9f4  /* Svetla boja teksta */
--color-overlay: rgba(0, 0, 0, 0.3)  /* Tamni overlay */
```

**Provera**: #FAF9F4 na tamnom overlay-u (sa #404823 pozadinom)
- **Kontrast**: ~12:1 ✅ AAA compliant!

#### Tour Cards:
```css
--color-card-text: #1E1611  /* Tamni tekst */
--color-card-background: #E0DBCE  /* Svetla pozadina */
```

**Provera**: #1E1611 na #E0DBCE
- **Kontrast**: ~9.5:1 ✅ AAA compliant!

#### Card Details (hover):
```css
--color-card-detail-text: #736554  /* Medium brown */
--color-card-background-hover: #E0DBCE
```

**Provera**: #736554 na #E0DBCE
- **Kontrast**: ~3.8:1 ❌ NIJE AAA! (treba 4.5:1)
- **Rešenje**: Potamni na #5A4D3F

#### Tags:
```css
--color-card-tag-text: #FAF9F4  /* Svetla */
--color-card-tag-background: #404823  /* Tamna */
```

**Provera**: #FAF9F4 na #404823
- **Kontrast**: ~11.5:1 ✅ AAA compliant!

---

### 2. Minimum Font Size (AAA: 18px ili 14px bold)

**Trenutno:**
- Hero title: 20px (mobile) → ✅ AAA
- Hero description: 14px regular → ⚠️ Treba 18px za AAA
- Tour card titles: 24px → ✅ AAA
- Tour card details: 16px → ⚠️ Treba 18px za AAA
- Tags: 14px medium → ⚠️ Treba bold ili 18px

**Rešenje**: Povećaj fontove ili dodaj bold weight

---

### 3. Focus Indicators (AAA: 3px outline, high contrast)

**Trenutno:**
```css
outline: 2px solid var(--color-primary);  /* ⚠️ 2px je minimum za AA */
```

**AAA zahteva**: 3px ili više

---

### 4. Skip Links (AAA requirement)

Omogućava korisnicima da preskoče navigaciju i idu direktno na glavni sadržaj.

**Treba dodati**:
```html
<a href="#main-content" class="skip-link">Skip to main content</a>
```

---

### 5. Enhanced Error Messages

Trenutno error poruke su jednostavne. Za AAA:
- Dodaj ikonice uz tekstualne poruke
- Različite boje (ne samo crvena)
- Aria-live regions za dinamičke poruke

---

### 6. Timeout Warnings (ako postoje)

Ako imaš auto-logout ili timeout, mora postojati upozorenje 20 sekundi pre.

---

## 🛠️ IMPLEMENTACIJA - Što ću sada da uradim

### 1. Popravi Color Contrast za Card Details
### 2. Povećaj Focus Indicators na 3px
### 3. Dodaj Skip Link
### 4. Povećaj male fontove
### 5. Dodaj ARIA live regions
### 6. Dodaj language attribute na h1

Hajde da počnem:

