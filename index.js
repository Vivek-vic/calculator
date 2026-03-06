// ============================================================
// STATE — these variables track the calculator's memory
// ============================================================

let currentInput   = '0';   // The number currently being typed
let previousInput  = '';    // The number before an operator was pressed
let operator       = null;  // The active operator: +, −, ×, ÷
let shouldResetDisplay = false; // true after = or operator press


// ============================================================
// DOM REFERENCES — grab elements once, reuse everywhere
// ============================================================

const resultEl    = document.getElementById('result');
const expressionEl = document.getElementById('expression');


// ============================================================
// DISPLAY — update the screen
// ============================================================

function updateDisplay() {
  resultEl.textContent = currentInput;

  // Shrink font for long numbers
  const len = currentInput.replace('-', '').replace('.', '').length;
  resultEl.classList.remove('medium', 'small');
  if (len >= 10) resultEl.classList.add('small');
  else if (len >= 7) resultEl.classList.add('medium');
}

function updateExpression(text) {
  expressionEl.textContent = text;
}

// Trigger the flash animation on result
function flashResult() {
  resultEl.classList.remove('flash');
  // Force reflow so the animation restarts even if triggered twice
  void resultEl.offsetWidth;
  resultEl.classList.add('flash');
}


// ============================================================
// INPUT DIGIT — called when 0–9 is pressed
// ============================================================

function inputDigit(digit) {
  // If we just pressed = or an operator, start fresh
  if (shouldResetDisplay) {
    currentInput = digit;
    shouldResetDisplay = false;
  } else {
    // Prevent multiple leading zeros: "00" → "0"
    if (currentInput === '0') {
      currentInput = digit;
    } else {
      // Limit to 12 digits so it fits the display
      if (currentInput.replace('-', '').replace('.', '').length < 12) {
        currentInput += digit;
      }
    }
  }
  updateDisplay();
}


// ============================================================
// DECIMAL POINT — adds "." only if not already present
// ============================================================

function inputDecimal() {
  if (shouldResetDisplay) {
    currentInput = '0.';
    shouldResetDisplay = false;
    updateDisplay();
    return;
  }
  if (!currentInput.includes('.')) {
    currentInput += '.';
    updateDisplay();
  }
}


// ============================================================
// OPERATOR — called when +, −, ×, ÷ is pressed
// ============================================================

function inputOperator(op) {
  // If an operator was already chosen and user types a new number
  // then presses another operator — calculate the intermediate result first
  if (operator && !shouldResetDisplay) {
    calculate(true); // silent = true (no flash)
  }

  previousInput = currentInput;
  operator = op;
  shouldResetDisplay = true;

  updateExpression(`${previousInput} ${op}`);

  // Highlight the active operator button
  document.querySelectorAll('.btn-operator').forEach(btn => {
    btn.classList.toggle('active', btn.textContent.trim() === op);
  });
}


// ============================================================
// CALCULATE — performs the math when = is pressed
// ============================================================

function calculate(silent = false) {
  if (!operator || !previousInput) return;

  const a = parseFloat(previousInput);
  const b = parseFloat(currentInput);
  let result;

  switch (operator) {
    case '+': result = a + b; break;
    case '−': result = a - b; break;
    case '×': result = a * b; break;
    case '÷':
      if (b === 0) {
        currentInput = 'Error';
        updateDisplay();
        updateExpression('');
        operator = null;
        previousInput = '';
        return;
      }
      result = a / b;
      break;
    default: return;
  }

  // Avoid floating point weirdness like 0.1 + 0.2 = 0.30000000000000004
  result = parseFloat(result.toPrecision(12));

  if (!silent) {
    updateExpression(`${previousInput} ${operator} ${currentInput} =`);
    flashResult();
  }

  // Clear operator button highlights
  document.querySelectorAll('.btn-operator').forEach(btn => {
    btn.classList.remove('active');
  });

  currentInput = String(result);
  operator = null;
  previousInput = '';
  shouldResetDisplay = true;

  updateDisplay();
}


// ============================================================
// CLEAR — resets everything back to zero
// ============================================================

function clearAll() {
  currentInput  = '0';
  previousInput = '';
  operator      = null;
  shouldResetDisplay = false;

  updateDisplay();
  updateExpression('');

  document.querySelectorAll('.btn-operator').forEach(btn => {
    btn.classList.remove('active');
  });
}


// ============================================================
// TOGGLE SIGN — flips between positive and negative
// ============================================================

function toggleSign() {
  if (currentInput === '0' || currentInput === 'Error') return;
  currentInput = currentInput.startsWith('-')
    ? currentInput.slice(1)       // remove the minus
    : '-' + currentInput;         // add the minus
  updateDisplay();
}


// ============================================================
// PERCENTAGE — divides current value by 100
// ============================================================

function percentage() {
  if (currentInput === 'Error') return;
  currentInput = String(parseFloat(currentInput) / 100);
  updateDisplay();
}


// ============================================================
// KEYBOARD SUPPORT — lets users type on their keyboard
// ============================================================

document.addEventListener('keydown', function(e) {
  if (e.key >= '0' && e.key <= '9') inputDigit(e.key);
  else if (e.key === '.')  inputDecimal();
  else if (e.key === '+')  inputOperator('+');
  else if (e.key === '-')  inputOperator('−');
  else if (e.key === '*')  inputOperator('×');
  else if (e.key === '/')  { e.preventDefault(); inputOperator('÷'); }
  else if (e.key === 'Enter' || e.key === '=') calculate();
  else if (e.key === 'Escape') clearAll();
  else if (e.key === 'Backspace') handleBackspace();
  else if (e.key === '%') percentage();
});


// ============================================================
// BACKSPACE — delete the last character typed
// ============================================================

function handleBackspace() {
  if (shouldResetDisplay || currentInput === 'Error') return;
  if (currentInput.length === 1 || (currentInput.length === 2 && currentInput.startsWith('-'))) {
    currentInput = '0';
  } else {
    currentInput = currentInput.slice(0, -1);
  }
  updateDisplay();
}


// ============================================================
// INIT — make sure display is correct on load
// ============================================================

updateDisplay();