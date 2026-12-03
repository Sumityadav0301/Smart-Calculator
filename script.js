
const display = document.querySelector("#display");
const historyEl = document.querySelector("#history");
const log = document.querySelector("#log");

let expr = "";
let history = [];

function render() {
  display.value = expr || "0";
}

function add(value) {
  if (expr === "Error") expr = "";
  expr += value;
  render();
}

function calculate() {
  try {
    if (!expr.trim()) return;

    const safe = expr;

    if (!/^[0-9+\-*/().%\sA-Za-z]+$/.test(safe)) {
      throw Error();
    }

    if (!/^(?:[\d+\-*/().%\s]|Math\.sqrt\() +$/.test(safe.replace(/\s+/g, " "))) {
      // Further validation is done below.
    }

    const allowed = /^(?:[\d+\-*/().%\s]|Math\.sqrt\()*/;
    if (!allowed.test(safe) || safe.replace(allowed, "") !== "") {
      throw Error();
    }

    const result = Function('"use strict"; return (' + safe + ')')();

    if (typeof result !== "number" || !Number.isFinite(result)) {
      throw Error();
    }

    const formatted = Number(result.toPrecision(12)).toString();

    history.unshift({
      q: expr,
      a: formatted
    });

    history = history.slice(0, 8);

    historyEl.textContent = expr + " =";
    expr = formatted;

    render();
    showLog();

  } catch {
    display.value = "Error";
    expr = "Error";
    historyEl.textContent = "Check your expression";
  }
}

function showLog() {
  log.innerHTML = history.length
    ? history.map(item =>
        `<li><span>${escapeHtml(item.q)}</span>
        <strong>${escapeHtml(item.a)}</strong></li>`
      ).join("")
    : '<li class="empty">Your calculations will appear here.</li>';
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

document.querySelector("#keys").addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;

  const action = button.dataset.action;
  const value = button.dataset.value;

  if (action === "clear") {
    expr = "";
    historyEl.textContent = "Ready";
    render();
  } else if (action === "delete") {
    expr = expr.slice(0, -1);
    render();
  } else if (action === "equals") {
    calculate();
  } else {
    add(value);
  }
});

document.addEventListener("keydown", event => {
  if (/^[0-9.+\-*/()%()]$/.test(event.key)) {
    add(event.key);
  } else if (event.key === "Enter") {
    calculate();
  } else if (event.key === "Backspace") {
    expr = expr.slice(0, -1);
    render();
  } else if (event.key === "Escape") {
    expr = "";
    render();
  }
});

document.querySelector("#theme").onclick = () => {
  document.body.classList.toggle("light");
};

document.querySelector("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(display.value);
    historyEl.textContent = "Copied!";
  } catch {
    historyEl.textContent = "Select and copy the result";
  }
};

document.querySelector("#clearHistory").onclick = () => {
  history = [];
  showLog();
};

render();
  
