# 📋 TaskFlow: Agile Kanban Board with Time-Tracking

TaskFlow is a modern, high-performance Kanban board tool. This application features native browser Drag and Drop events, active running task time-tracking, search and priority filtering, and automated unit test suites using **Vitest**.

---

## 🚀 Key Features

* **Agile Kanban Board**: 3 columns ("To Do", "In Progress", "Done") to visualize project tasks.
* **Native HTML5 Drag and Drop**: Drag cards smoothly between columns. Columns automatically highlight with dashes and gradient glows when cards hover over them.
* **Individual Time-Tracking**:
  * Tasks inside the "In Progress" column automatically start a live ticking clock.
  * Ticking updates occur via a high-performance 1-second interval loop that updates active cards without redrawing the DOM.
  * Moving tasks out of "In Progress" automatically pauses the timer and logs the cumulative duration.
  * Completed tasks in the "Done" column display the final time spent.
* **Agile Filtering Controls**:
  * Search tasks by title in real-time.
  * Filter cards dynamically by priority tags (🔴 High, 🟡 Medium, 🟢 Low).
* **Modal Forms**: Clean overlay form modal to create task entities.
* **Celebratory Settles**: Confetti blast celebrating the completion of a task.
* **State Persistence**: Saves task layouts in `localStorage`. Includes sample tasks for immediate interaction.

---

## 🎨 UI Design & Styling Details

* **Pastel SaaS Aesthetics**: Clean dark borders, distinct rounded cards, and color-coded priority indicators.
* **Responsive Column Layouts**: Dynamic CSS grid layout that automatically stacks columns into a vertical list on tablet and mobile viewports.
* **Micro-Animations**:
  * Rotating clock hands for active running tasks.
  * Clean modal scale-up transitions.
  * Slide-down deletions animations.

---

## 🧪 Testing Suite (Vitest)

TaskFlow features **14 unit tests** covering calculations, parsing, validations, and storage serialization.

### Tested Areas:
1. **Time spent Utilities (`src/js/utils/time.js`)**:
   * Formatting seconds into padded strings (e.g. `45` -> `"45s"`, `72` -> `"01m 12s"`, `3665` -> `"01h 01m 05s"`).
   * Calculating active duration from unix timestamps.
   * Protecting calculations against reverse system clock adjustments.
2. **Form Validators (`src/js/utils/validator.js`)**:
   * Rejecting empty or long titles (>40 chars).
   * Enforcing description length boundaries.
   * Ensuring priority falls within acceptable parameters.
3. **Storage Serializers (`src/js/utils/storage.js`)**:
   * Serializing and saving lists.
   * Returning fallbacks on empty queries.

---

## 🛠️ Run & Test Locally

1. **Install dependencies**:
   ```bash
   cd projects/task-flow
   npm install
   ```

2. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

3. **Run Unit Tests**:
   ```bash
   npm run test
   ```
