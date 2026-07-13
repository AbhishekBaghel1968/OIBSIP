// Mock DOM variables before requiring/evaluating script.js
global.document = {
  addEventListener: () => {},
  getElementById: (id) => {
    return {
      id,
      style: {},
      classList: {
        add: () => {},
        remove: () => {},
        toggle: () => true
      },
      addEventListener: () => {},
      textContent: ""
    };
  },
  querySelectorAll: () => {
    return {
      forEach: () => {}
    };
  }
};

global.localStorage = {
  getItem: () => "[]",
  setItem: () => {}
};

global.navigator = {
  clipboard: {
    writeText: () => Promise.resolve()
  }
};

// Simple visual console indicator
function assertEqual(actual, expected, testName) {
  if (actual === expected) {
    console.log(`[PASS] ${testName}`);
  } else {
    console.error(`[FAIL] ${testName}: Expected "${expected}", but got "${actual}"`);
    process.exit(1);
  }
}

// Load script.js logic using fs
const fs = require('fs');
const code = fs.readFileSync('script.js', 'utf8');

// Execute code in global scope
eval(code);

console.log("Starting CalcPro X Parser Engine Unit Tests...\n");

try {
  // Test Basic Addition & Precedence
  assertEqual(formatResultValue(evaluateString("3 + 4 * 2 / ( 1 - 5 )", "deg")), "1", "Basic Arithmetic & Precedence");
  
  // Test Decimals
  assertEqual(formatResultValue(evaluateString("0.1 + 0.2", "deg")), "0.3", "Float addition precision");
  
  // Test Modulo / Percentage (Postfix)
  assertEqual(formatResultValue(evaluateString("50 * 10%", "deg")), "5", "Percentage evaluation (50 * 10%)");

  // Test Division by zero protection
  try {
    evaluateString("5 / 0");
    console.error("[FAIL] Division by Zero: Expected Error not thrown");
    process.exit(1);
  } catch (err) {
    assertEqual(err.message, "Cannot divide by zero", "Division by zero exception message");
  }

  // Test Trigonometry exact cases in DEG
  assertEqual(formatResultValue(evaluateString("sin(30)", "deg")), "0.5", "sin(30) in Degrees");
  assertEqual(formatResultValue(evaluateString("sin(180)", "deg")), "0", "sin(180) in Degrees (exact 0)");
  assertEqual(formatResultValue(evaluateString("cos(90)", "deg")), "0", "cos(90) in Degrees (exact 0)");
  assertEqual(formatResultValue(evaluateString("tan(45)", "deg")), "1", "tan(45) in Degrees");

  // Test Trigonometry in RAD
  assertEqual(Math.abs(evaluateString("sin(3.141592653589793)", "rad")) < 1e-15, true, "sin(pi) in Radians is approximately 0");

  // Test Logarithms
  assertEqual(formatResultValue(evaluateString("log(100)", "deg")), "2", "log10(100)");
  assertEqual(formatResultValue(evaluateString("ln(e)", "deg")), "1", "Natural log of e");

  // Test Powers
  assertEqual(formatResultValue(evaluateString("2^3", "deg")), "8", "Power 2^3");
  
  // Test Square
  assertEqual(formatResultValue(evaluateString("(5)^2", "deg")), "25", "Square (5)^2");

  // Test Auto-closing parentheses
  assertEqual(formatResultValue(evaluateString("((2 + 3) * 4", "deg")), "20", "Auto-close unclosed parenthesis");

  console.log("\nAll unit tests passed successfully!");
} catch (error) {
  console.error("Test execution failed with error:", error);
  process.exit(1);
}
