// Global State Storage variables
let currentInput = '0';
let previousInput = '';
let selectedOperator = null;
let resetScreenOnNextInput = false;

// DOM View Selectors
const currentDisplay = document.getElementById('current-operand');
const previousDisplay = document.getElementById('previous-operand');

// Updates text inside screen containers
function updateDisplay() {
    currentDisplay.innerText = currentInput;
    if (selectedOperator !== null) {
        previousDisplay.innerText = `${previousInput} ${selectedOperator}`;
    } else {
        previousDisplay.innerText = previousInput;
    }
}

// Numerical input routing logic
function appendNumber(num) {
    if (resetScreenOnNextInput) {
        currentInput = '';
        resetScreenOnNextInput = false;
    }

    // Block accidental double decimals
    if (num === '.' && currentInput.includes('.')) return;

    if (currentInput === '0' && num !== '.') {
        currentInput = num;
    } else {
        currentInput += num;
    }
    updateDisplay();
}

// Operator assignment handling logic
function appendOperator(op) {
    if (selectedOperator !== null && !resetScreenOnNextInput) {
        calculate();
    }
    
    selectedOperator = op;
    previousInput = currentInput;
    resetScreenOnNextInput = true;
    updateDisplay();
}

// Global reset backspace function
function clearScreen() {
    currentInput = '0';
    previousInput = '';
    selectedOperator = null;
    resetScreenOnNextInput = false;
    updateDisplay();
}

// Single-digit clear logic
function deleteLast() {
    if (resetScreenOnNextInput) return;
    if (currentInput.length <= 1) {
        currentInput = '0';
    } else {
        currentInput = currentInput.slice(0, -1);
    }
    updateDisplay();
}

// Mathematical Evaluation Routine (Secure replacement for eval)
function calculate() {
    if (selectedOperator === null || resetScreenOnNextInput) return;

    const prev = parseFloat(previousInput);
    const current = parseFloat(currentInput);

    if (isNaN(prev) || isNaN(current)) return;

    let result = 0;

    switch (selectedOperator) {
        case '+':
            result = prev + current;
            break;
        case '-':
            result = prev - current;
            break;
        case '×':
            result = prev * current;
            break;
        case '÷':
            if (current === 0) {
                currentInput = "Error";
                selectedOperator = null;
                previousInput = '';
                resetScreenOnNextInput = true;
                updateDisplay();
                return;
            }
            result = prev / current;
            break;
        case '%':
            result = (prev / 100) * current;
            break;
        default:
            return;
    }

    // Limit floating-point errors (e.g., 0.1 + 0.2 = 0.300000000004)
    currentInput = parseFloat(result.toFixed(10)).toString();
    selectedOperator = null;
    previousInput = '';
    resetScreenOnNextInput = true;
    updateDisplay();
}

// Hardware Keyboard Event Integration Hooks
window.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9' || e.key === '.') appendNumber(e.key);
    if (e.key === '+') appendOperator('+');
    if (e.key === '-') appendOperator('-');
    if (e.key === '*' || e.key === 'x') appendOperator('×');
    if (e.key === '/') {
        e.preventDefault(); // Prevents page quick-find shortcuts
        appendOperator('÷');
    }
    if (e.key === '%') appendOperator('%');
    if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        calculate();
    }
    if (e.key === 'Backspace') deleteLast();
    if (e.key === 'Escape') clearScreen();
});