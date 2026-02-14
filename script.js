// Simple calculator logic with keyboard support and light sanitization

const display = document.getElementById('display');
const buttons = document.querySelectorAll('.btn');

let current = ''; // current expression

function updateDisplay() {
  display.textContent = current === '' ? '0' : current;
}

// Append value (digit, dot, operator)
function appendValue(val) {
  // Prevent multiple dots inside a number: basic handling by checking last token
  if (val === '.') {
    // find last token after operator
    const lastToken = current.split(/[\+\-\*\/%]/).pop();
    if (lastToken.includes('.')) return;
    if (lastToken === '') {
      // If dot after operator or empty, prepend 0
      current += '0';
    }
  }
  current += val;
  updateDisplay();
}

// Backspace
function backspace() {
  if (current.length > 0) {
    current = current.slice(0, -1);
    updateDisplay();
  }
}

// Clear
function clearAll() {
  current = '';
  updateDisplay();
}

// Safe evaluate
function calculate() {
  if (current.trim() === '') return;
  // Allow only digits, operators, parentheses, dot, percent, and whitespace
  const safe = /^[0-9+\-*/().% \t]+$/;
  if (!safe.test(current)) {
    display.textContent = 'Error';
    current = '';
    return;
  }

  // Convert percentage like "50%" into "(50/100)" for evaluation
  // Replace occurrences of number% with (number/100)
  const expr = current.replace(/(\d+(\.\d+)?)%/g, '($1/100)');

  try {
    // Use Function constructor instead of eval for a tiny bit more clarity
    // We have validated allowed chars above
    const result = Function('"use strict"; return (' + expr + ')')();
    // Handle undefined or NaN
    if (result === undefined || Number.isNaN(result)) {
      display.textContent = 'Error';
      current = '';
    } else {
      // Trim long floats
      current = String(Number.isFinite(result) ? +parseFloat(result).toPrecision(12) : result);
      updateDisplay();
    }
  } catch (e) {
    display.textContent = 'Error';
    current = '';
  }
}

// Handle button clicks
buttons.forEach(btn => {
  btn.addEventListener('click', () => {
    const v = btn.getAttribute('data-value');
    const action = btn.getAttribute('data-action');

    if (action === 'clear') {
      clearAll();
      return;
    }
    if (action === 'backspace') {
      backspace();
      return;
    }
    if (action === 'equals') {
      calculate();
      return;
    }
    if (v) {
      appendValue(v);
    }
  });
});

// Keyboard support
window.addEventListener('keydown', (e) => {
  const key = e.key;
  // Digit or operator keys
  if (/^[0-9+\-*/().%]$/.test(key)) {
    appendValue(key);
    e.preventDefault();
    return;
  }
  if (key === 'Enter' || key === '=') {
    calculate();
    e.preventDefault();
    return;
  }
  if (key === 'Backspace') {
    backspace();
    e.preventDefault();
    return;
  }
  if (key === 'Escape' || key === 'c' || key === 'C') {
    clearAll();
    e.preventDefault();
    return;
  }
});