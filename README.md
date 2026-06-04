# 🚀 Developer Portfolio: Small Web Projects & Testing Showcase

Welcome to my portfolio of high-impact frontend applications! This repository contains production-ready, resume-grade web tools designed with ES6 modules, responsive dark layouts, animations, and comprehensive automated test coverage.

---

## 📂 Projects Included

### 1. 💰 [FinanceBuddy (Asset Tracker & Split-Bill Workspace)](./projects/finance-buddy)
*A sleek, glassmorphic dashboard for personal budgeting, category expense distribution graphing, and tip/tax bill-splitting.*
* **Highlights**: ES6 separation of concerns, 27 unit tests (Vitest), local storage state sync, canvas-confetti settles, slide-out deletes.
* **Tech Stack**: HTML5, CSS3, Vanilla JS, Vitest, Vite.

### 2. 🧠 [QuizQuest (Interactive Quiz Platform & Custom Creator)](./projects/quiz-quest)
*A vibrant cyberpunk-themed trivia console where users can play timed categories from the Open Trivia API or construct, validate, and play their own custom quiz decks.*
* **Highlights**: Trivia API fetching, game state machine, card-flip CSS animations, form builder validators, 15+ unit tests (Vitest).
* **Tech Stack**: HTML5, CSS3, Vanilla JS, Vitest, Vite.

---

## 🛠️ Monorepo Setup & Quick Start

Each project is contained in its own folder under `projects/` and has its own isolated dependencies and configurations.

### 1. Running FinanceBuddy
```bash
cd projects/finance-buddy
npm install
npm run dev      # Runs dev server at http://localhost:5173
npm run test     # Runs 27 unit tests
```

### 2. Running QuizQuest
```bash
cd projects/quiz-quest
npm install
npm run dev      # Runs dev server at http://localhost:5173
npm run test     # Runs unit tests
```
