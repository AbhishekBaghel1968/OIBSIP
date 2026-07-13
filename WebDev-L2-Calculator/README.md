# CalcPro X - Premium Web Scientific Calculator

CalcPro X is a premium, high-performance browser-based scientific calculator built with vanilla **HTML5**, **CSS3**, and **ES6+ JavaScript**. It features a modern **Glassmorphism UI**, **3 custom interactive themes**, and a custom-built **Expression Parser Engine** (satisfying all rules against utilizing `eval()`).

---

## 1. Design & UI/UX Architecture

CalcPro X is structured using modern frontend styling paradigms:
- **Glassmorphic Cards**: Leveraging `backdrop-filter: blur(20px)` and semi-transparent borders to create a floating frosted pane aesthetic.
- **Dynamic CSS Theme Engine**: Employs CSS Variables (Custom Properties) scoped under body class selectors (`.theme-dark`, `.theme-light`, `.theme-cyber`) to hot-swap background mesh gradients, button colors, and layouts smoothly.
- **Three Unique Themes**:
  - **Dark Mode (Default)**: Deep amethyst mesh backdrop, translucent panels, and vibrant neon violet accents.
  - **Light Mode**: Airy pastel sunset gradient, bright transparent overlays, and indigo typography.
  - **Cyberpunk Mode**: A retro-futuristic dark display featuring high-contrast neon green, hot pink, and warning yellows, scanlines, and digital CRT text-glow effects.
- **Double Layout Adaptability**: On screen widths above `650px`, the keyboard transitions into a side-by-side layout (Scientific keyboard on left, Standard layout on right) for a physical console look. On narrow screen sizes (mobiles), it collapses smoothly.
- **Active UI Micro-interactions**: Smooth button scales (`transform: scale(0.93)`), hover state shadows, visual screen flashes (alerting success, error, or screen clears), and a Canvas/JS-less material ink ripple trigger on clicks.

---

## 2. Project Directory Structure

```
WebDev-L2-Calculator/
├── index.html       # Semantic HTML5 Layout & Structure
├── style.css        # Responsive Layout & Design System Stylesheet
├── script.js        # Core Mathematical Parser & UI State Logic
├── README.md        # Comprehensive Project Documentation
├── assets/          # Project Icons and Fonts
└── screenshots/     # Application Walkthrough Assets
```

---

## 3. Module & Engine Breakdowns

### A. Parser Engine (in `script.js`)
To eliminate safety risks, CalcPro X completely avoids the native `eval()` function. Instead, it utilizes a custom-built mathematical evaluator:
1. **MathTokenizer**: A character stream scanner that identifies Numbers, Functions (`sin`, `cos`, `tan`, `log`, `ln`, `sqrt`), Constants (`PI`, `E`), and Operators (`+`, `-`, `*`, `/`, `^`, `(`, `)`, `%`).
2. **MathParser**: An implementation of a **Recursive Descent Parser** representing operator precedence levels:
   - *Expression*: Handles Addition (`+`) and Subtraction (`-`).
   - *Term*: Handles Multiplication (`*`) and Division (`/`).
   - *Factor*: Handles Exponents (`^`).
   - *Power*: Handles Postfix percent (`%`).
   - *Primary*: Evaluates Parentheses `()`, Constants, and trigonometric operations (incorporating precision rounding to fix anomalies like `sin(180) = 0` or float errors like `0.1 + 0.2 = 0.3`).

### B. Display & History Manager
- **Sequential Operator Chaining**: Tracks if operators are chained or swapped (e.g. typing `+` and immediately changing to `×` replaces the trailing operator).
- **Calculation History Panel**: Tracks formulas and outcomes, saving them locally under `localStorage`. Users can double-click history items to recall values or export the list into a standard `.csv` file.

### C. Keyboard Bindings & Access
All key inputs are mapped to standard keyboard commands for screen-reader and desktop compatibility. Memory actions are hooked to `Alt` keys (`Alt+C` for MC, `Alt+R` for MR, `Alt+A` for M+, and `Alt+S` for M-).

---

## 4. OIBSIP Task Requirements Check

| Requirement | Implementation Detail | Status |
| :--- | :--- | :---: |
| **No eval()** | Custom recursive descent tokenizer and parser built in `script.js`. | **Verified** |
| **Vanilla JavaScript** | All logic written using standard ES6 classes and state variables. | **Verified** |
| **addEventListener** | All button presses, theme selections, and keyboard hotkeys are bound using standard Event Listeners. | **Verified** |
| **CSS Grid Layout** | Keyboard grids are fully aligned using CSS Grid templates. | **Verified** |
| **Division by Zero Safety**| The parser intercepts division by zero and outputs a clean `"Cannot divide by zero"` warning. | **Verified** |
| **Theme Swapper** | Hot-swaps body class names with persistent `localStorage` saving. | **Verified** |
| **Scientific Keys** | Integrates trig functions, logarithms, brackets, squaring, and mathematical constants. | **Verified** |
| **Responsive Design** | Optimized using Flexbox, CSS Grid, and media queries down to mobile dimensions. | **Verified** |
| **Accessibility** | Built using semantic buttons, ARIA labels, tab index routes, and keyboard navigation. | **Verified** |
