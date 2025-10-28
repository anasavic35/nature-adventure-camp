# 📱 Grid Sistem - README

## ✅ Šta je napravljeno

Grid sistem je kreiran sa tačnim specifikacijama koje ste tražili:

### Mobilna verzija (< 768px)
- **4 kolone**
- **16px margin** (levo/desno)
- **16px gutter** (razmak između kolona)

### Tablet (768px+)
- **12 kolona**
- **24px margin**
- **24px gutter**

### Desktop (1024px+)
- **12 kolona**  
- **32px margin**
- **32px gutter**

## 🔑 KLJUČNA RAZLIKA

Grid sistem **NIJE** automatski primenjen na ceo sajt!

- ❌ Grid.css **NIJE** importovan u `index.css`
- ❌ Grid **NEĆE** uticati na postojeće komponente
- ✅ Bottom Bar ostaje netaknut
- ✅ Grid možete koristiti samo gde želite

## 📁 Kreirani fajlovi

1. **`app/src/styles/grid.css`** - Glavni grid sistem
2. **`app/src/styles/GRID_KAKO_KORISTITI.md`** - Detaljna dokumentacija
3. **`app/src/components/examples/GridTestPage.tsx`** - Test stranica
4. **`app/src/components/examples/GridTestPage.css`** - Stilovi za test stranicu

## 🚀 Kako koristiti

### Opcija 1: U pojedinačnoj komponenti (preporučeno za testiranje)

```tsx
import React from 'react';
import '../styles/grid.css'; // Importujte samo ovde

function MyComponent() {
  return (
    <div className="grid-container">
      <div className="grid-row">
        <div className="col-2">Levo</div>
        <div className="col-2">Desno</div>
      </div>
    </div>
  );
}
```

### Opcija 2: Globalno (samo ako ste sigurni)

Dodajte u `app/src/index.css`:

```css
@import './styles/grid.css';
```

## 🧪 Testiranje

Da biste testirali grid sistem:

1. Otvorite `app/src/components/examples/GridTestPage.tsx`
2. Dodajte komponentu u vašu aplikaciju privremeno
3. Testirajte grid bez uticaja na ostale komponente
4. Bottom Bar će nastaviti da radi normalno

## 📖 Dokumentacija

Pogledajte `app/src/styles/GRID_KAKO_KORISTITI.md` za detaljne primere i objašnjenja.

## 💡 Preporuka

Počnite sa testiranjem na jednoj komponenti (npr. PublicHome.tsx ili PublicAdventures.tsx) pre nego što primenite grid globalno.

Grid sistem je spreman za upotrebu! 🎉
