# 💰 FinanceBuddy: Asset Tracker & Split-Bill Workspace

FinanceBuddy is a visually stunning, premium personal wealth tracker and shared expense divider. Designed as a **resume-ready frontend portfolio piece**, this application demonstrates ES6 modular architecture, DOM lifecycle coordination, sleek dark glassmorphism design, and a **comprehensive unit test suite** using **Vitest**.

---

## 🚀 Key Features

* **Net Worth Overview**: Real-time asset summary calculating current balance, total income, and total expenses dynamically.
* **Interactive Transaction Ledger**:
  * Record incomes or expenses with distinct validations.
  * Search transactions instantly.
  * Filter records dynamically using interactive filter pills (All, Incomes, Expenses).
  * Smooth CSS slide-out entry deletion animations.
* **Dynamic Distribution Chart**: Auto-calculating horizontal progress bars representing the percentage share of each category (Food, Housing, Utilities, etc.) with custom accent colors.
* **Settle & Split bill calculator**:
  * Divide shared restaurant, travel, or utility bills.
  * Calculates tips and taxes with high-precision decimal rounding.
  * Animated digit counter counting up to the final share.
  * Celebratory canvas-confetti blast when bills are successfully settled.
* **Persistent Storage**: Data automatically saves and restores from `localStorage` with safe JSON parse error handlers.

---

## 🎨 Design & Aesthetic Highlights

* **Premium Theme**: Tailored deep slate color system featuring rich translucent background layers, fine border glows, and glowing interactive hover states.
* **Glassmorphic Cards**: Utilizing native CSS `backdrop-filter: blur(16px)` to achieve beautiful depth on layouts.
* **Custom Micro-Animations**:
  * Smooth transaction deletion transitions (`item-exit` slide-out keyframes).
  * Smooth category progress bar widths sliding on layout updates.
  * Digit roll-up counters for financial figures.
* **Typography & Iconography**: Rounded modern letterforms using Google Fonts (Outfit) and custom responsive vector SVGs.

---

## 🧪 Testing Suite (Vitest)

To highlight automated testing proficiency, FinanceBuddy comes with **27 automated unit tests** that cover 100% of the core math, storage serialization, and validation logic.

### Tested Areas:
1. **Math Calculations (`src/js/utils/math.js`)**:
   * Total balance summation logic.
   * Floating-point precision error protection (e.g., `0.1 + 0.2 === 0.3`).
   * Categorized aggregates math.
   * Complex split shares math (tip/tax percentage division checks).
   * Edge-case validations (throwing errors for zero/negative division).
2. **Persistence Storage (`src/js/utils/storage.js`)**:
   * LocalStorage serialization validation.
   * Graceful fallback operations on corrupt, broken, or empty localStorage buffers.
   * Custom mocking of browser environment APIs inside Node.js.
3. **Form Validations (`src/js/utils/validation.js`)**:
   * Checking limits (empty forms, extreme inputs, out of range lengths).
   * Confirming numeric types and non-negative parameters.

---

## 📂 Project Structure

```
├── index.html               # Semantic HTML layout structure
├── style.css                # Premium styling custom tokens
├── package.json             # NPM dependencies & testing script routes
├── vite.config.js           # Configuration for tests and build pipelines
├── src/
│   ├── js/
│   │   ├── app.js           # Core UI Controller (DOM events & transitions)
│   │   ├── state.js         # Single-source-of-truth state container
│   │   └── utils/
│   │       ├── math.js      # Pure math calculations
│   │       ├── storage.js   # LocalStorage persistence handlers
│   │       └── validation.js# Form validation rules
└── tests/
    ├── math.test.js         # Unit tests checking math logic
    ├── storage.test.js      # Unit tests checking storage state operations
    └── validation.test.js   # Unit tests checking form constraints
```

---

## 🛠️ Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/yourusername/finance-buddy.git
   cd finance-buddy
   ```

2. **Install dependencies**:
   Make sure you have [Node.js](https://nodejs.org/) installed.
   ```bash
   npm install
   ```

3. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

4. **Execute Tests**:
   To run the test suite once:
   ```bash
   npm run test
   ```
   To run tests in watch mode (reruns on file edits):
   ```bash
   npm run test:watch
   ```

5. **Generate Production Bundle**:
   To compile and minify assets:
   ```bash
   npm run build
   ```
