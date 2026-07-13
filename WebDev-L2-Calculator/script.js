/**
 * CalcPro X - Premium Scientific Calculator
 * Custom Math Logic, Expression Parser, Event Listeners, and Advanced UI States.
 * Designed to satisfy Oasis InfoByte (OIBSIP) Web Development Level 2 Task requirements.
 */

// ==========================================
// 1. Math Parser Engine (Safe, no eval())
// ==========================================

class MathTokenizer {
  constructor(input) {
    this.input = input;
    this.index = 0;
  }

  tokenize() {
    const tokens = [];
    while (this.index < this.input.length) {
      const char = this.input[this.index];

      // Skip whitespace
      if (/\s/.test(char)) {
        this.index++;
        continue;
      }

      // Numbers (integers & floating points)
      if (/[0-9.]/.test(char)) {
        let numStr = "";
        let hasDecimal = false;
        while (this.index < this.input.length && /[0-9.]/.test(this.input[this.index])) {
          if (this.input[this.index] === '.') {
            if (hasDecimal) break; // Prevent multiple decimals in a single number
            hasDecimal = true;
          }
          numStr += this.input[this.index];
          this.index++;
        }
        tokens.push({ type: 'NUMBER', value: parseFloat(numStr) });
        continue;
      }

      // Alphabetic words (constants and scientific functions)
      if (/[a-zA-Z]/.test(char)) {
        let word = "";
        while (this.index < this.input.length && /[a-zA-Z0-9]/.test(this.input[this.index])) {
          word += this.input[this.index];
          this.index++;
        }
        const upper = word.toUpperCase();
        if (upper === 'PI') {
          tokens.push({ type: 'CONSTANT', value: Math.PI });
        } else if (upper === 'E') {
          tokens.push({ type: 'CONSTANT', value: Math.E });
        } else if (['SIN', 'COS', 'TAN', 'LOG', 'LN', 'SQRT'].includes(upper)) {
          tokens.push({ type: 'FUNCTION', value: upper });
        } else {
          throw new Error(`Unknown operator/function: "${word}"`);
        }
        continue;
      }

      // Single-character Operators
      if (['+', '-', '*', '/', '^', '(', ')', '%'].includes(char)) {
        tokens.push({ type: 'OPERATOR', value: char });
        this.index++;
        continue;
      }

      throw new Error(`Unexpected character: "${char}"`);
    }
    return tokens;
  }
}

class MathParser {
  constructor(tokens, angleUnit = 'deg') {
    this.tokens = tokens;
    this.index = 0;
    this.angleUnit = angleUnit;
  }

  peek() {
    return this.tokens[this.index];
  }

  next() {
    return this.tokens[this.index++];
  }

  parse() {
    if (this.tokens.length === 0) return 0;
    const result = this.parseExpression();
    if (this.index < this.tokens.length) {
      throw new Error("Invalid syntax: Extra characters found.");
    }
    return result;
  }

  // Precedence level 5: Addition and Subtraction
  parseExpression() {
    let result = this.parseTerm();
    while (true) {
      const token = this.peek();
      if (token && token.type === 'OPERATOR' && (token.value === '+' || token.value === '-')) {
        const op = this.next().value;
        const right = this.parseTerm();
        if (op === '+') {
          result += right;
        } else {
          result -= right;
        }
      } else {
        break;
      }
    }
    return result;
  }

  // Precedence level 4: Multiplication and Division
  parseTerm() {
    let result = this.parseFactor();
    while (true) {
      const token = this.peek();
      if (token && token.type === 'OPERATOR' && (token.value === '*' || token.value === '/')) {
        const op = this.next().value;
        const right = this.parseFactor();
        if (op === '*') {
          result *= right;
        } else {
          if (right === 0) {
            throw new Error("Cannot divide by zero");
          }
          result /= right;
        }
      } else {
        break;
      }
    }
    return result;
  }

  // Precedence level 3: Power (Exponentiation)
  parseFactor() {
    let result = this.parsePower();
    while (true) {
      const token = this.peek();
      if (token && token.type === 'OPERATOR' && token.value === '^') {
        this.next(); // Consume '^'
        const right = this.parsePower();
        result = Math.pow(result, right);
      } else {
        break;
      }
    }
    return result;
  }

  // Precedence level 2: Postfix percent operator (%)
  parsePower() {
    let result = this.parsePrimary();
    while (true) {
      const token = this.peek();
      if (token && token.type === 'OPERATOR' && token.value === '%') {
        this.next(); // Consume '%'
        result = result / 100.0;
      } else {
        break;
      }
    }
    return result;
  }

  // Precedence level 1: Primary values (Numbers, constants, brackets, functions)
  parsePrimary() {
    const token = this.peek();
    if (!token) {
      throw new Error("Incomplete expression");
    }

    // Unary plus/minus
    if (token.type === 'OPERATOR' && token.value === '-') {
      this.next(); // Consume '-'
      return -this.parsePrimary();
    }
    if (token.type === 'OPERATOR' && token.value === '+') {
      this.next(); // Consume '+'
      return this.parsePrimary();
    }

    // Numbers & Constants
    if (token.type === 'NUMBER' || token.type === 'CONSTANT') {
      return this.next().value;
    }

    // Functions: sin, cos, tan, log, ln, sqrt
    if (token.type === 'FUNCTION') {
      const func = this.next().value;
      const nextToken = this.peek();
      if (!nextToken || nextToken.value !== '(') {
        throw new Error(`Missing '(' after ${func}`);
      }
      this.next(); // Consume '('
      
      const arg = this.parseExpression();
      const closing = this.next();
      if (!closing || closing.value !== ')') {
        throw new Error(`Missing ')' for function ${func}`);
      }

      switch (func) {
        case 'SIN':
          if (this.angleUnit === 'deg') {
            const normalized = arg % 360;
            if (normalized === 0 || Math.abs(normalized) === 180) return 0;
            if (normalized === 90) return 1;
            if (normalized === 270 || normalized === -90) return -1;
            return Math.sin(arg * Math.PI / 180);
          }
          return Math.sin(arg);

        case 'COS':
          if (this.angleUnit === 'deg') {
            const normalized = Math.abs(arg) % 360;
            if (normalized === 90 || normalized === 270) return 0;
            if (normalized === 0) return 1;
            if (normalized === 180) return -1;
            return Math.cos(arg * Math.PI / 180);
          }
          return Math.cos(arg);

        case 'TAN':
          if (this.angleUnit === 'deg') {
            const normalized = arg % 180;
            if (normalized === 0 || Math.abs(normalized) === 180) return 0;
            if (Math.abs(normalized) === 90) {
              throw new Error("Undefined tangent (tan of 90°)");
            }
            return Math.tan(arg * Math.PI / 180);
          } else {
            if (Math.abs(Math.cos(arg)) < 1e-15) {
              throw new Error("Undefined tangent");
            }
          }
          return Math.tan(arg);

        case 'LOG':
          if (arg <= 0) {
            throw new Error("Invalid logarithm domain");
          }
          return Math.log10(arg);

        case 'LN':
          if (arg <= 0) {
            throw new Error("Invalid logarithm domain");
          }
          return Math.log(arg);

        case 'SQRT':
          if (arg < 0) {
            throw new Error("Negative square root error");
          }
          return Math.sqrt(arg);

        default:
          throw new Error(`Unhandled function: ${func}`);
      }
    }

    // Parentheses grouping
    if (token.type === 'OPERATOR' && token.value === '(') {
      this.next(); // Consume '('
      const result = this.parseExpression();
      const closing = this.next();
      if (!closing || closing.value !== ')') {
        throw new Error("Unclosed parenthesis");
      }
      return result;
    }

    throw new Error(`Unexpected character: "${token.value}"`);
  }
}

// Safely evaluate expressions containing custom visual representations
function evaluateString(expr, angleUnit = 'deg') {
  // Convert screen representations to parser operations
  let sanitized = expr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'PI')
    .replace(/e/g, 'E');

  // Auto-close open parentheses to guarantee valid structures for users
  let openParentheses = 0;
  for (let char of sanitized) {
    if (char === '(') openParentheses++;
    if (char === ')') openParentheses--;
  }
  while (openParentheses > 0) {
    sanitized += ')';
    openParentheses--;
  }

  // Tokenize & Parse
  const tokenizer = new MathTokenizer(sanitized);
  const tokens = tokenizer.tokenize();
  const parser = new MathParser(tokens, angleUnit);
  return parser.parse();
}

// Float precision adjuster (handles 0.1 + 0.2 = 0.3 cleanly)
function formatResultValue(val) {
  if (isNaN(val)) return "Error";
  if (!isFinite(val)) return "Error";
  
  // Clean decimal precision issues
  let result = Number(val.toFixed(12));
  
  // Switch to scientific representation for massive/tiny numbers
  if (Math.abs(result) >= 1e12 || (Math.abs(result) < 1e-6 && result !== 0)) {
    return result.toExponential(7);
  }
  return result.toString();
}


// ==========================================
// 2. State Management & DOM Setup
// ==========================================

const state = {
  expression: "",       // Formula string displayed on secondary screen
  currentInput: "",     // The buffer of digits being active typed
  isCalculated: false,  // True if result was computed, resets upon new input
  memory: 0,            // Memory store register
  angleUnit: "deg"      // 'deg' or 'rad' mode
};

// UI Elements Cache
let elExpression, elDisplay, elMemoryIndicator, elAngleUnitIndicator, elHistoryList, elHistoryEmpty;
let elThemeDark, elThemeLight, elThemeCyber, elHistoryPanel, elToast;

document.addEventListener('DOMContentLoaded', () => {
  // Bind UI Elements
  elExpression = document.getElementById('calc-expression');
  elDisplay = document.getElementById('calc-display');
  elMemoryIndicator = document.getElementById('memory-indicator');
  elAngleUnitIndicator = document.getElementById('angle-indicator');
  elHistoryList = document.getElementById('history-list');
  elHistoryEmpty = document.getElementById('history-empty');
  elHistoryPanel = document.getElementById('history-panel');
  elToast = document.getElementById('toast-notification');

  // Themes
  elThemeDark = document.getElementById('theme-dark');
  elThemeLight = document.getElementById('theme-light');
  elThemeCyber = document.getElementById('theme-cyber');

  // Load and apply theme configuration
  initTheme();
  
  // Load and display memory indicators
  updateMemoryIndicator();

  // Load calculation history from localStorage
  loadHistory();

  // Wire UI Action Click Event Listeners
  bindButtons();

  // Wire Keyboard Shortcut Listeners
  bindKeyboard();
});


// ==========================================
// 3. UI Display Rendering Controllers
// ==========================================

function updateDisplay() {
  // Update the secondary calculation path line
  elExpression.textContent = state.expression || "";
  
  // Update primary calculation result line
  if (state.currentInput) {
    elDisplay.textContent = state.currentInput;
  } else {
    // If input is clean, show 0 or default helper
    elDisplay.textContent = "0";
  }
  
  // Auto-scroll long equations to the right
  elExpression.scrollLeft = elExpression.scrollWidth;
  elDisplay.scrollLeft = elDisplay.scrollWidth;
}

function flashScreen(colorClass) {
  const screen = document.getElementById('screen-container');
  screen.classList.add(colorClass);
  setTimeout(() => {
    screen.classList.remove(colorClass);
  }, 180);
}

// Show a sleek CSS-based toast notice
function showToast(message) {
  elToast.textContent = message;
  elToast.classList.add('visible');
  setTimeout(() => {
    elToast.classList.remove('visible');
  }, 2000);
}


// ==========================================
// 4. Memory Functions
// ==========================================

function updateMemoryIndicator() {
  if (state.memory !== 0) {
    elMemoryIndicator.style.display = 'inline-block';
    elMemoryIndicator.textContent = `M (${formatResultValue(state.memory)})`;
  } else {
    elMemoryIndicator.style.display = 'none';
  }
}

function handleMemory(action) {
  let displayValue = parseFloat(state.currentInput || "0");
  if (isNaN(displayValue)) displayValue = 0;

  switch (action) {
    case 'MC':
      state.memory = 0;
      showToast("Memory Cleared (MC)");
      break;
    case 'MR':
      state.currentInput = formatResultValue(state.memory);
      state.isCalculated = false;
      showToast("Memory Recalled (MR)");
      break;
    case 'M+':
      state.memory += displayValue;
      showToast("Added to Memory (M+)");
      break;
    case 'M-':
      state.memory -= displayValue;
      showToast("Subtracted from Memory (M-)");
      break;
    case 'MS':
      state.memory = displayValue;
      showToast("Saved to Memory (MS)");
      break;
  }
  updateMemoryIndicator();
  updateDisplay();
}


// ==========================================
// 5. Interactive Click Bindings (Grid Keys)
// ==========================================

function bindButtons() {
  const buttons = document.querySelectorAll('.btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const type = btn.getAttribute('data-type');
      const val = btn.getAttribute('data-val');
      
      // Perform dynamic ripple effect
      createRipple(e, btn);

      handleInput(type, val);
    });
  });

  // History Toggle Slider Panel
  const toggleHistoryBtn = document.getElementById('btn-toggle-history');
  if (toggleHistoryBtn) {
    toggleHistoryBtn.addEventListener('click', () => {
      elHistoryPanel.classList.toggle('open');
      const isOpen = elHistoryPanel.classList.contains('open');
      toggleHistoryBtn.setAttribute('aria-expanded', isOpen);
    });
  }

  // Close History Button
  const closeHistoryBtn = document.getElementById('btn-close-history');
  if (closeHistoryBtn) {
    closeHistoryBtn.addEventListener('click', () => {
      elHistoryPanel.classList.remove('open');
      if (toggleHistoryBtn) toggleHistoryBtn.setAttribute('aria-expanded', 'false');
    });
  }

  // Clear History Log
  const clearHistoryBtn = document.getElementById('btn-clear-history');
  if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener('click', () => {
      localStorage.removeItem('calc-history');
      loadHistory();
      showToast("History Log Cleared");
    });
  }

  // Export History Data
  const exportHistoryBtn = document.getElementById('btn-export-history');
  if (exportHistoryBtn) {
    exportHistoryBtn.addEventListener('click', () => {
      exportHistory();
    });
  }

  // Theme Selectors
  elThemeDark.addEventListener('click', () => setTheme('dark'));
  elThemeLight.addEventListener('click', () => setTheme('light'));
  elThemeCyber.addEventListener('click', () => setTheme('cyber'));

  // Copy Clipboard Trigger
  const copyBtn = document.getElementById('btn-copy-result');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const displayVal = elDisplay.textContent;
      if (displayVal && displayVal !== "Error") {
        navigator.clipboard.writeText(displayVal)
          .then(() => showToast("Copied to clipboard!"))
          .catch(() => showToast("Failed to copy."));
      } else {
        showToast("Nothing to copy.");
      }
    });
  }
}

// Micro-interaction button ripple creator
function createRipple(event, button) {
  const circle = document.createElement("span");
  const diameter = Math.max(button.clientWidth, button.clientHeight);
  const radius = diameter / 2;

  circle.style.width = circle.style.height = `${diameter}px`;
  circle.style.left = `${event.clientX - button.getBoundingClientRect().left - radius}px`;
  circle.style.top = `${event.clientY - button.getBoundingClientRect().top - radius}px`;
  circle.classList.add("ripple");

  // Remove existing ripples to avoid cluttering DOM
  const ripple = button.getElementsByClassName("ripple")[0];
  if (ripple) {
    ripple.remove();
  }

  button.appendChild(circle);
}


// ==========================================
// 6. Action Processing Logic Rules
// ==========================================

function handleInput(type, val) {
  // Reset calculation lock state if typing numbers after a finalized equals computation
  if (state.isCalculated && ['number', 'decimal', 'function', 'constant', 'parenthesis'].includes(type)) {
    state.currentInput = "";
    state.expression = "";
    state.isCalculated = false;
  }

  switch (type) {
    case 'number':
      // Avoid preceding multi-zero values
      if (state.currentInput === "0" && val === "0") return;
      if (state.currentInput === "0") {
        state.currentInput = val;
      } else {
        state.currentInput += val;
      }
      break;

    case 'decimal':
      if (state.isCalculated) {
        state.currentInput = "0.";
        state.expression = "";
        state.isCalculated = false;
      } else if (!state.currentInput) {
        state.currentInput = "0.";
      } else if (!state.currentInput.includes('.')) {
        state.currentInput += '.';
      }
      break;

    case 'operator':
      handleOperator(val);
      break;

    case 'function':
      // Open immediate parenthesis function like sin(
      state.expression += val + "(";
      state.isCalculated = false;
      break;

    case 'constant':
      // Append immediate PI / e symbol to current calculation
      if (state.currentInput) {
        state.expression += state.currentInput + " × ";
        state.currentInput = "";
      }
      state.expression += val;
      break;

    case 'parenthesis':
      if (val === '(') {
        if (state.currentInput) {
          state.expression += state.currentInput + " × ";
          state.currentInput = "";
        }
        state.expression += "(";
      } else { // ')'
        state.expression += (state.currentInput || "") + ")";
        state.currentInput = "";
      }
      break;

    case 'square':
      // Raise active operand to power 2
      if (state.currentInput) {
        state.expression += "(" + state.currentInput + ")^2";
        state.currentInput = "";
      } else if (state.expression) {
        state.expression = "(" + state.expression + ")^2";
      }
      break;

    case 'percent':
      // Suffix percent evaluation
      if (state.currentInput) {
        state.currentInput += "%";
      }
      break;

    case 'clear':
      state.expression = "";
      state.currentInput = "";
      state.isCalculated = false;
      flashScreen('clear-flash');
      break;

    case 'backspace':
      if (state.currentInput.length > 0) {
        state.currentInput = state.currentInput.slice(0, -1);
      } else if (state.expression.length > 0) {
        // Backspace into operator expressions
        state.expression = state.expression.trim();
        state.expression = state.expression.slice(0, -1).trim();
      }
      break;

    case 'angle':
      state.angleUnit = state.angleUnit === 'deg' ? 'rad' : 'deg';
      elAngleUnitIndicator.textContent = state.angleUnit.toUpperCase();
      showToast(`Angle unit switched to ${state.angleUnit.toUpperCase()}`);
      break;

    case 'memory':
      handleMemory(val);
      return; // Handled state renders directly inside handleMemory

    case 'equals':
      evaluateActiveCalculation();
      break;
  }

  updateDisplay();
}

function handleOperator(op) {
  // If result was just computed, let the operator act on the outcome
  if (state.isCalculated) {
    state.expression = state.currentInput + " " + op + " ";
    state.currentInput = "";
    state.isCalculated = false;
    return;
  }

  // Handle standard chaining when operator is typed
  if (state.currentInput) {
    state.expression += state.currentInput + " " + op + " ";
    state.currentInput = "";
  } else if (state.expression) {
    // Sequential operator chaining replacement
    // E.g. If user types "5 + " and changes mind to "×", replace operator
    const trimmed = state.expression.trim();
    const lastChar = trimmed.slice(-1);
    if (['+', '−', '×', '÷'].includes(lastChar)) {
      state.expression = trimmed.slice(0, -1) + op + " ";
    } else if (trimmed.slice(-1) === ')') {
      state.expression += " " + op + " ";
    }
  } else {
    // If expression is empty and minus is clicked, start negative number
    if (op === '−') {
      state.currentInput = "−";
    }
  }
}

function evaluateActiveCalculation() {
  // Concatenate active inputs to form final string
  let query = state.expression;
  if (state.currentInput) {
    query += state.currentInput;
  }

  // Trim extra trailing operator space
  query = query.trim();
  const lastChar = query.slice(-1);
  if (['+', '−', '×', '÷'].includes(lastChar)) {
    query = query.slice(0, -1).trim();
  }

  if (!query) return;

  try {
    const rawResult = evaluateString(query, state.angleUnit);
    const finalFormatted = formatResultValue(rawResult);

    if (finalFormatted === "Error") {
      throw new Error("Invalid output numerical value");
    }

    // Add entry to History Storage
    saveToHistory(query, finalFormatted);

    // Swap state
    state.expression = query + " =";
    state.currentInput = finalFormatted;
    state.isCalculated = true;
    
    flashScreen('success-flash');
  } catch (err) {
    // Output evaluation anomalies gracefully
    console.error(err);
    state.currentInput = "Error";
    state.isCalculated = true;
    flashScreen('error-flash');
    
    // Provide a contextual toast error helper
    showToast(err.message || "Calculation Error");
  }
}


// ==========================================
// 7. History Mechanism (LocalStorage & CSV)
// ==========================================

function saveToHistory(expr, result) {
  let list = [];
  try {
    list = JSON.parse(localStorage.getItem('calc-history') || '[]');
  } catch (e) {
    list = [];
  }

  // Prepend new operations to top of array, caps history elements to 50
  list.unshift({ expr, result, time: new Date().toLocaleTimeString() });
  if (list.length > 50) {
    list.pop();
  }

  localStorage.setItem('calc-history', JSON.stringify(list));
  loadHistory();
}

function loadHistory() {
  let list = [];
  try {
    list = JSON.parse(localStorage.getItem('calc-history') || '[]');
  } catch (e) {
    list = [];
  }

  if (list.length === 0) {
    elHistoryEmpty.style.display = 'block';
    elHistoryList.innerHTML = '';
  } else {
    elHistoryEmpty.style.display = 'none';
    elHistoryList.innerHTML = list.map((item, index) => `
      <div class="history-item" data-index="${index}" tabindex="0" role="button" aria-label="History: ${item.expr} equals ${item.result}. Double click to recall.">
        <div class="history-expr">${item.expr}</div>
        <div class="history-res">= ${item.result}</div>
        <div class="history-meta">
          <span>${item.time}</span>
          <button class="btn-history-recall" title="Recall equation" data-expr="${item.expr.replace(/"/g, '&quot;')}">Use</button>
        </div>
      </div>
    `).join('');

    // Bind item double clicks or recall buttons clicks
    const historyCards = elHistoryList.querySelectorAll('.history-item');
    historyCards.forEach(card => {
      card.addEventListener('dblclick', () => {
        const itemIndex = card.getAttribute('data-index');
        recallHistoryItem(list[itemIndex]);
      });

      // Accessible enter key support
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const itemIndex = card.getAttribute('data-index');
          recallHistoryItem(list[itemIndex]);
        }
      });
    });

    const recallBtns = elHistoryList.querySelectorAll('.btn-history-recall');
    recallBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const exprVal = btn.getAttribute('data-expr');
        state.expression = "";
        state.currentInput = exprVal;
        state.isCalculated = false;
        updateDisplay();
        elHistoryPanel.classList.remove('open');
        showToast("Recalled equation to screen!");
      });
    });
  }
}

function recallHistoryItem(item) {
  state.expression = "";
  state.currentInput = item.result;
  state.isCalculated = false;
  updateDisplay();
  
  // Close history sidedrawer panel
  elHistoryPanel.classList.remove('open');
  showToast("Recalled result!");
}

function exportHistory() {
  let list = [];
  try {
    list = JSON.parse(localStorage.getItem('calc-history') || '[]');
  } catch (e) {
    list = [];
  }

  if (list.length === 0) {
    showToast("No history items to export.");
    return;
  }

  // Create clean CSV content
  let csvContent = "data:text/csv;charset=utf-8,Time,Expression,Result\n";
  list.forEach(item => {
    const escapedExpr = `"${item.expr.replace(/"/g, '""')}"`;
    const escapedRes = `"${item.result.replace(/"/g, '""')}"`;
    csvContent += `"${item.time}",${escapedExpr},${escapedRes}\n`;
  });

  const encodedUri = encodeURI(csvContent);
  const downloadLink = document.createElement("a");
  downloadLink.setAttribute("href", encodedUri);
  downloadLink.setAttribute("download", "calc_pro_x_history.csv");
  document.body.appendChild(downloadLink);
  downloadLink.click();
  document.body.removeChild(downloadLink);
  showToast("Exported history to CSV");
}


// ==========================================
// 8. Dynamic Theme Configurations
// ==========================================

function initTheme() {
  const stored = localStorage.getItem('calc-theme') || 'dark';
  setTheme(stored);
}

function setTheme(themeName) {
  // Clear other active body classes
  document.body.classList.remove('theme-dark', 'theme-light', 'theme-cyber');
  document.body.classList.add(`theme-${themeName}`);

  // Update theme pill selector buttons states
  const themeControls = [
    { name: 'dark', el: elThemeDark },
    { name: 'light', el: elThemeLight },
    { name: 'cyber', el: elThemeCyber }
  ];

  themeControls.forEach(ctrl => {
    if (ctrl.name === themeName) {
      ctrl.el.classList.add('active');
      ctrl.el.setAttribute('aria-pressed', 'true');
    } else {
      ctrl.el.classList.remove('active');
      ctrl.el.setAttribute('aria-pressed', 'false');
    }
  });

  localStorage.setItem('calc-theme', themeName);
}


// ==========================================
// 9. Keyboard Accessibility Mapping
// ==========================================

function bindKeyboard() {
  document.addEventListener('keydown', (e) => {
    // Avoid calculations shortcuts conflict while editing other forms (though calculator is full screen)
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
      return;
    }

    const key = e.key;

    // Numerical Keys 0-9
    if (/[0-9]/.test(key)) {
      handleInput('number', key);
    }
    // Decimals
    else if (key === '.') {
      handleInput('decimal', '.');
    }
    // Basic Arithmetic operators
    else if (key === '+') {
      handleInput('operator', '+');
    }
    else if (key === '-') {
      handleInput('operator', '−');
    }
    else if (key === '*') {
      handleInput('operator', '×');
    }
    else if (key === '/') {
      e.preventDefault(); // Prevent browser search prompts
      handleInput('operator', '÷');
    }
    // Exponent symbol (Shift+6)
    else if (key === '^') {
      handleInput('operator', '^');
    }
    // Modulo Percent symbol
    else if (key === '%') {
      handleInput('percent', '%');
    }
    // Brackets
    else if (key === '(') {
      handleInput('parenthesis', '(');
    }
    else if (key === ')') {
      handleInput('parenthesis', ')');
    }
    // Evaluates calculation (Enter or Equals key)
    else if (key === 'Enter' || key === '=') {
      e.preventDefault();
      handleInput('equals', '=');
    }
    // Backspace delete character
    else if (key === 'Backspace') {
      handleInput('backspace', '⌫');
    }
    // Escape key resets screen values
    else if (key === 'Escape') {
      handleInput('clear', 'C');
    }
    // Scientific custom shortcuts
    else if (key.toLowerCase() === 'p') {
      handleInput('constant', 'π');
    }
    else if (key.toLowerCase() === 'e') {
      // Check if e is clicked standalone without modifiers
      if (!e.ctrlKey && !e.altKey && !e.metaKey) {
        handleInput('constant', 'e');
      }
    }
    // Memory hotkeys bindings: Alt + C (MC), Alt + R (MR), Alt + P (M+), Alt + M (M-)
    else if (e.altKey) {
      const lower = key.toLowerCase();
      if (lower === 'c') {
        e.preventDefault();
        handleMemory('MC');
      } else if (lower === 'r') {
        e.preventDefault();
        handleMemory('MR');
      } else if (lower === 'a') { // M+ Addition (a for add)
        e.preventDefault();
        handleMemory('M+');
      } else if (lower === 's') { // M- Subtraction (s for subtract)
        e.preventDefault();
        handleMemory('M-');
      }
    }
  });
}
