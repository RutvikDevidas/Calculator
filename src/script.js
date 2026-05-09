let expression = "";
const display = document.getElementById("display");
const buttons = document.querySelectorAll(".bot");
const operators = ["+", "-", "X", "/"];

function updateDisplay(value) {
  display.innerText = value || "0";
}

function evaluateMathString(value) {
  const normalizedExpression = value.replace(/X/g, "*");

  return Function(`"use strict"; return (${normalizedExpression})`)();
}

function getLastNumberSegment() {
  return expression.split(/[+\-X/]/).pop();
}

function applyPercentage() {
  const operatorMatches = [...expression.matchAll(/[+\-X/]/g)];
  const lastMatch = operatorMatches.at(-1);
  const lastSegment = getLastNumberSegment();

  if (!lastSegment || lastSegment === "-") {
    return;
  }

  if (!lastMatch) {
    expression = String(Number(lastSegment) / 100);
    return;
  }

  const operator = lastMatch[0];
  const operatorIndex = lastMatch.index;
  const leftExpression = expression.slice(0, operatorIndex);
  const rightValue = Number(lastSegment);
  let percentageValue = rightValue / 100;

  if (leftExpression) {
    const leftValue = evaluateMathString(leftExpression);

    if (operator === "+" || operator === "-") {
      percentageValue = (leftValue * rightValue) / 100;
    }
  }

  expression =
    expression.slice(0, expression.length - lastSegment.length) +
    String(percentageValue);
}

function appendValue(value) {
  if (value === "%") {
    applyPercentage();
    return;
  }

  if (value === ".") {
    const lastSegment = getLastNumberSegment();
    if (lastSegment.includes(".")) {
      return;
    }

    expression += lastSegment === "" ? "0." : ".";
    return;
  }

  if (operators.includes(value)) {
    if (expression === "" && value !== "-") {
      return;
    }

    const lastChar = expression.slice(-1);
    if (operators.includes(lastChar)) {
      expression = expression.slice(0, -1) + value;
      return;
    }
  }

  expression += value;
}

function evaluateExpression() {
  if (expression === "") {
    return "0";
  }

  try {
    const result = evaluateMathString(expression);

    if (!Number.isFinite(result)) {
      return "Error";
    }

    return String(result);
  } catch {
    return "Error";
  }
}

buttons.forEach((button) => {
  button.addEventListener("click", (event) => {
    const value = event.target.innerText.trim();

    if (value === "AC") {
      expression = "";
      updateDisplay(expression);
      return;
    }

    if (value === "C") {
      expression = expression.slice(0, -1);
      updateDisplay(expression);
      return;
    }

    if (value === "=") {
      expression = evaluateExpression();
      updateDisplay(expression);
      return;
    }

    if (expression === "Error") {
      expression = "";
    }

    appendValue(value);
    updateDisplay(expression);
  });
});
