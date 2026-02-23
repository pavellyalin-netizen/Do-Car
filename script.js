const display = document.getElementById('display');
const historyEl = document.getElementById('history');

let current = '0';
let previous = null;
let operator = null;
let shouldResetCurrent = false;

function updateDisplay() {
  display.textContent = current.replace('.', ',');
}

function setHistory(text) {
  historyEl.textContent = text;
}

function inputDigit(value) {
  if (shouldResetCurrent) {
    current = '0';
    shouldResetCurrent = false;
  }

  if (value === '.') {
    if (!current.includes('.')) {
      current += '.';
    }
  } else if (current === '0') {
    current = value;
  } else {
    current += value;
  }

  updateDisplay();
}

function applyOperator(nextOperator) {
  const currentNumber = Number(current);

  if (previous === null) {
    previous = currentNumber;
  } else if (operator) {
    previous = calculate(previous, currentNumber, operator);
    current = String(previous);
    updateDisplay();
  }

  operator = nextOperator;
  shouldResetCurrent = true;
  setHistory(`${formatNumber(previous)} ${symbolForOperator(operator)}`);
}

function symbolForOperator(op) {
  return {
    add: '+',
    subtract: '−',
    multiply: '×',
    divide: '÷',
  }[op];
}

function formatNumber(num) {
  if (Number.isNaN(num) || !Number.isFinite(num)) {
    return 'Ошибка';
  }
  return String(Number(num.toFixed(8))).replace('.', ',');
}

function calculate(a, b, op) {
  switch (op) {
    case 'add':
      return a + b;
    case 'subtract':
      return a - b;
    case 'multiply':
      return a * b;
    case 'divide':
      return b === 0 ? NaN : a / b;
    default:
      return b;
  }
}

function equals() {
  if (operator === null || previous === null) {
    return;
  }

  const right = Number(current);
  const result = calculate(previous, right, operator);
  setHistory(`${formatNumber(previous)} ${symbolForOperator(operator)} ${formatNumber(right)} =`);
  current = Number.isFinite(result) ? String(Number(result.toFixed(8))) : '0';
  updateDisplay();

  if (!Number.isFinite(result)) {
    setHistory('Ой! Делить на ноль нельзя 🌈');
  }

  previous = null;
  operator = null;
  shouldResetCurrent = true;
}

function clearAll() {
  current = '0';
  previous = null;
  operator = null;
  shouldResetCurrent = false;
  setHistory('Готово к новым примерам!');
  updateDisplay();
}

function backspace() {
  if (shouldResetCurrent) {
    return;
  }

  if (current.length <= 1) {
    current = '0';
  } else {
    current = current.slice(0, -1);
  }
  updateDisplay();
}

function toggleSign() {
  if (current === '0') return;
  current = current.startsWith('-') ? current.slice(1) : `-${current}`;
  updateDisplay();
}

function applyPercent() {
  current = String(Number(current) / 100);
  setHistory('Процент посчитан! ✨');
  updateDisplay();
}

function applySqrt() {
  const number = Number(current);
  if (number < 0) {
    setHistory('Корень из отрицательного числа нельзя 🙈');
    return;
  }
  current = String(Number(Math.sqrt(number).toFixed(8)));
  setHistory('Волшебный корень готов! 🪄');
  updateDisplay();
}

document.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) return;

  const { value, action } = target.dataset;

  if (value !== undefined) {
    inputDigit(value);
    return;
  }

  if (!action) return;

  if (['add', 'subtract', 'multiply', 'divide'].includes(action)) {
    applyOperator(action);
    return;
  }

  switch (action) {
    case 'equals':
      equals();
      break;
    case 'clear':
      clearAll();
      break;
    case 'backspace':
      backspace();
      break;
    case 'toggle-sign':
      toggleSign();
      break;
    case 'percent':
      applyPercent();
      break;
    case 'sqrt':
      applySqrt();
      break;
    default:
      break;
  }
});

updateDisplay();
