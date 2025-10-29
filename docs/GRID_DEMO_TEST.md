# 🧪 Grid System Demo - Uputstvo za testiranje

## ✅ Šta je spremno

Grid Demo komponenta je dodana na **PublicHome** stranicu i prikazuje grid sistem na svim verzijama uređaja!

## 📱 Grid Specifikacije

| Uređaj | Breakpoint | Kolone | Margin | Gutter |
|--------|-----------|--------|--------|--------|
| **Mobile** | < 768px | **4** | 16px | 16px |
| **Tablet** | 768px - 1023px | **8** | 24px | 20px |
| **Laptop** | 1024px - 1439px | **8** | 80px | 20px |
| **Desktop** | 1440px+ | **12** | 110px | 20px |

## 🎯 Kako testirati

### 1. Pokrenite aplikaciju
```bash
cd app
npm start
```

### 2. Otvorite browser
Aplikacija će se otvoriti na `http://localhost:3000`

### 3. Otvorite DevTools
- **Windows/Linux**: `F12` ili `Ctrl + Shift + I`
- **Mac**: `Cmd + Option + I`

### 4. Uključite Responsive Design Mode
- **Windows/Linux**: `Ctrl + Shift + M`
- **Mac**: `Cmd + Option + M`

### 5. Testirajte različite rezolucije

#### 📱 Mobile Test (375px)
- Postavite širinu na **375px**
- **Šta vidite:**
  - ✅ Badge "📱 Mobile: 4 cols"
  - ✅ Test 1: 4 kolone (1-4)
  - ✅ Test 2: 2 kartice po redu
  - ✅ Margin 16px sa strane
  - ✅ Gutter 16px između elemenata
  - ✅ Samo Mobile spec box

#### 💻 Tablet Test (768px)
- Postavite širinu na **768px**
- **Šta vidite:**
  - ✅ Badge "💻 Tablet: 8 cols"
  - ✅ Test 1: 8 kolona (1-8)
  - ✅ Test 2: 4 kartice po redu
  - ✅ Margin 24px sa strane
  - ✅ Gutter 20px između elemenata
  - ✅ Mobile + Tablet spec boxes

#### 🖥️ Laptop Test (1024px)
- Postavite širinu na **1024px**
- **Šta vidite:**
  - ✅ Badge "🖥️ Laptop: 8 cols"
  - ✅ Test 1: 8 kolona (1-8)
  - ✅ Test 2: 4 kartice po redu
  - ✅ **Margin 80px** sa strane (VEĆE margine!)
  - ✅ Gutter 20px između elemenata
  - ✅ Mobile + Tablet + Laptop spec boxes

#### 🖥️ Desktop Test (1440px)
- Postavite širinu na **1440px+**
- **Šta vidite:**
  - ✅ Badge "🖥️ Desktop: 12 cols"
  - ✅ Test 1: **12 kolona** (1-12)
  - ✅ Test 2: 4 kartice po redu (šire raspodeljene)
  - ✅ **Margin 110px** sa strane
  - ✅ Gutter 20px između elemenata
  - ✅ Sva 4 spec boxes vidljiva

## 🎨 Što testirati

### Test 1: Vizualizacija kolona
Numerisane kutije pokazuju koliko kolona ima grid na svakom uređaju:
- Mobile: vidite 1-4
- Tablet: vidite 1-8
- Laptop: vidite 1-8
- Desktop: vidite 1-12

### Test 2: Card Layout
Kartice se prilagođavaju broju kolona:
- Mobile: 2 kartice po redu (col-2 = 50%)
- Tablet: 4 kartice po redu (col-md-2 = 25%)
- Laptop: 4 kartice po redu (col-lg-2 = 25%)
- Desktop: 4 kartice po redu (col-xl-3 = 25%)

### Test 3: Različite širine
Demonstrira kako različite kombinacije kolona izgledaju na različitim uređajima.

### Test 4: Margin & Gutter Info
Spec boxes prikazuju trenutne parametre grid sistema za aktivni uređaj.

## 🔍 Provera margina i guttera

### Mobile (375px):
1. Otvorite Elements tab u DevTools
2. Kliknite na `.grid-container`
3. Videćete: `padding-left: 16px; padding-right: 16px;`
4. Kliknite na `.grid-row`
5. Videćete: `gap: 16px;`

### Tablet (768px):
1. Kliknite na `.grid-container`
2. Videćete: `padding-left: 24px; padding-right: 24px;`
3. Kliknite na `.grid-row`
4. Videćete: `gap: 20px;`

### Laptop (1024px):
1. Kliknite na `.grid-container`
2. Videćete: `padding-left: 80px; padding-right: 80px;`
3. Gutter ostaje `gap: 20px;`

### Desktop (1440px):
1. Kliknite na `.grid-container`
2. Videćete: `padding-left: 110px; padding-right: 110px;`
3. Gutter ostaje `gap: 20px;`

## ✅ Bottom Bar provera

Grid je importovan **samo u GridDemo komponenti**, tako da Bottom Navigation **neće biti uticana**!

Testirajte navigaciju - sve treba da radi normalno.

## 🎯 Šta dalje

Ako grid radi kako treba:
1. Možete ga primeniti na druge stranice (PublicAdventures, PublicAbout)
2. Ili globalno importovati u `src/index.css`
3. Ili ostaviti da se importuje po potrebi u pojedinačnim komponentama

## ❌ Uklanjanje demo komponente

Kada završite testiranje, jednostavno vratite PublicHome.tsx na prvobitno stanje ili zamenite GridDemo sa pravim sadržajem.
