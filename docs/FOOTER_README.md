# 🦶 Footer Komponenta - README

## ✅ Šta je napravljeno

Footer komponenta je kreirana prema specifikacijama sa slike:

### 📱 Struktura:
1. **Header** - "Kontaktirajte nas!" naslov
2. **Separator** - Siva linija
3. **Navigation** - Početna, Avanture, O kampu (sa active state)
4. **Social Links** - Instagram, Facebook, Gmail, WhatsApp
5. **Separator** - Siva linija
6. **Copyright** - © 2025 Nature Adventure Camp + Dizajn by Ana

## 📁 Kreirani fajlovi

1. **`src/components/organisms/Footer/Footer.tsx`** - Glavna komponenta
2. **`src/components/organisms/Footer/Footer.css`** - Stilovi
3. **`src/components/examples/FooterExample.tsx`** - Primer korišćenja
4. **Translation fajlovi** - Dodati `contactUs` i `designBy` ključevi

## 🎨 Specifikacije

### Mobile (< 768px):
- **Background**: #184A43 (tamno zelena)
- **Padding**: 16px 16px 20px
- **Gap**: 8px
- **Font**: Test Söhne
- **Colors**: 
  - Text: #FFFFFF
  - Inactive nav: rgba(255, 255, 255, 0.3)
  - Active nav: #FFFFFF
  - Separators: rgba(255, 255, 255, 0.3)

### Responsive:
- **Tablet (768px+)**: Veći padding, font sizes
- **Laptop (1024px+)**: Još veći padding (80px margine)
- **Desktop (1440px+)**: Najveći padding (110px margine)

## 🚀 Kako koristiti

### Osnovna upotreba:
```tsx
import Footer from '../organisms/Footer/Footer';

function App() {
  return (
    <div>
      {/* Main content */}
      <Footer />
    </div>
  );
}
```

### Sa navigation state:
```tsx
import Footer from '../organisms/Footer/Footer';

function App() {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <div>
      {/* Main content */}
      <Footer 
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
    </div>
  );
}
```

## 🎯 Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `activeTab` | `'home' \| 'adventures' \| 'about'` | `undefined` | Trenutno aktivan tab |
| `onTabChange` | `(tab: string) => void` | `undefined` | Callback za promenu tab-a |

## ✅ Features

### 🎨 Design:
- ✅ Tačno prema specifikacijama sa slike
- ✅ Responsive design (4 breakpoint-a)
- ✅ Test Söhne font family
- ✅ Tamno zelena boja (#184A43)
- ✅ Proper spacing i padding

### 🔗 Social Links:
- ✅ Instagram, Facebook, Gmail, WhatsApp
- ✅ Koristi postojeći SocialLinksGroup
- ✅ Hover effects
- ✅ Focus states za accessibility

### 🧭 Navigation:
- ✅ Active state styling
- ✅ Hover effects
- ✅ Click handlers
- ✅ Keyboard navigation

### 🌍 Internationalization:
- ✅ 4 jezika (sr, en, de, bs)
- ✅ Translation ključevi dodati
- ✅ Dinamički sadržaj

### ♿ Accessibility:
- ✅ Semantic HTML (`<footer>`, `<nav>`)
- ✅ ARIA attributes (`role`, `aria-label`, `aria-current`)
- ✅ Keyboard navigation
- ✅ Focus indicators
- ✅ Screen reader friendly

### 📱 Responsive:
- ✅ Mobile first approach
- ✅ 4 breakpoint-a (768px, 1024px, 1440px)
- ✅ Fluid layout (bez fixed width/height)
- ✅ Proper scaling

## 🧪 Testiranje

Za testiranje Footer komponente:

1. **Importujte FooterExample** u bilo koju stranicu
2. **Ili koristite Footer direktno** sa props-ima
3. **Testirajte responsive** - menjajte širinu browser-a
4. **Testirajte navigation** - kliknite na linkove
5. **Testirajte social links** - kliknite na ikone
6. **Testirajte accessibility** - koristite Tab za navigaciju

## 📖 Primer implementacije

```tsx
// U PublicApp.tsx ili bilo kojoj drugoj komponenti
import Footer from '../organisms/Footer/Footer';

function PublicApp() {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <main style={{ flex: 1 }}>
        {/* Sadržaj stranice */}
      </main>
      
      <Footer 
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
    </div>
  );
}
```

