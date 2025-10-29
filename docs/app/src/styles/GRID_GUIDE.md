# 📱 Grid System - Guide

## ⚠️ IMPORTANT
The grid system is **NOT** automatically imported into the project. This means it **will not affect** existing components or the Bottom Bar.

## How to Use

### Option 1: Import into individual component

```tsx
import React from 'react';
import '../styles/grid.css'; // Import grid only here

function MyComponent() {
  return (
    <div className="grid-container">
      <div className="grid-row">
        <div className="col-2">Half</div>
        <div className="col-2">Half</div>
      </div>
    </div>
  );
}
```

### Option 2: Global import (if you want)

If you want the grid to be available everywhere, add to `src/index.css`:

```css
@import './styles/grid.css';
```

**BUT** I recommend testing the grid on one component first before importing it globally!

## Specifications

### Mobile version (< 768px)
- **4 columns**
- **16px margin** (left/right)
- **16px gutter** (spacing between columns)

### Tablet (768px - 1023px)
- **8 columns**
- **24px margin**
- **20px gutter**

### Laptop (1024px - 1439px)
- **8 columns**
- **80px margin**
- **20px gutter**

### Desktop (1440px+)
- **12 columns**
- **110px margin**
- **20px gutter**

## Examples

### Basic usage

```jsx
// Two columns (50% each)
<div className="grid-container">
  <div className="grid-row">
    <div className="col-2">Left</div>
    <div className="col-2">Right</div>
  </div>
</div>

// Full width
<div className="grid-container">
  <div className="grid-row">
    <div className="col-4">Full row</div>
  </div>
</div>

// Asymmetric layout
<div className="grid-container">
  <div className="grid-row">
    <div className="col-1">25%</div>
    <div className="col-3">75%</div>
  </div>
</div>
```

### Responsive layout

```jsx
<div className="grid-container">
  <div className="grid-row">
    <div className="col-4 col-md-4 col-lg-4 col-xl-4">
      {/* Mobile: 100%, Tablet: 50%, Laptop: 50%, Desktop: 33% */}
      Card 1
    </div>
    <div className="col-4 col-md-4 col-lg-4 col-xl-4">
      Card 2
    </div>
    <div className="col-4 col-md-4 col-lg-4 col-xl-4">
      Card 3
    </div>
  </div>
</div>
```

### Card layout

```jsx
<div className="grid-container">
  <div className="grid-row">
    <div className="col-2 col-md-4 col-lg-4 col-xl-3">
      <div className="card">Card 1</div>
    </div>
    <div className="col-2 col-md-4 col-lg-4 col-xl-3">
      <div className="card">Card 2</div>
    </div>
    <div className="col-2 col-md-4 col-lg-4 col-xl-3">
      <div className="card">Card 3</div>
    </div>
    <div className="col-2 col-md-4 col-lg-4 col-xl-3">
      <div className="card">Card 4</div>
    </div>
  </div>
</div>
```

## Available classes

### Layout
- `.grid-container` - Main container (automatically adds margins)
- `.grid-row` - Row with columns

### Mobile columns (4-column)
- `.col-1` - 25% width
- `.col-2` - 50% width
- `.col-3` - 75% width
- `.col-4` - 100% width

### Tablet columns (8-column, 768px+)
- `.col-md-1` to `.col-md-8`

### Laptop columns (8-column, 1024px+)
- `.col-lg-1` to `.col-lg-8`

### Desktop columns (12-column, 1440px+)
- `.col-xl-1` to `.col-xl-12`

## Bottom Navigation

Bottom Navigation does **NOT** use the grid system and remains completely independent!

## Testing

See `src/components/examples/GridTestPage.tsx` for live examples.
