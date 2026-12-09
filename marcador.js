const form = document.querySelector("#score-form");
const objectives = Array.from(form.querySelectorAll("select"));
const chaosScore = document.querySelector("#chaos-score");
const orderScore = document.querySelector("#order-score");
const outcome = document.querySelector("#outcome");
const copy = document.querySelector("#copy");
const copyStatus = document.querySelector("#copy-status");
const storageKey = "falkenheim-marcador-v1";

function restoreScore() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey)) ?? {};
    for (const objective of objectives) {
      if (Array.from(objective.options).some(option => option.value === saved[objective.id])) {
        objective.value = saved[objective.id];
      }
    }
  } catch {
    // The scoreboard also works in browsers that block local storage.
  }
}

function updateScore() {
  const states = objectives.map(objective => objective.value);
  const chaos = states.filter(state => state === "chaos").length;
  const order = states.filter(state => state === "order").length;
  const pending = states.filter(state => state === "").length;

  chaosScore.textContent = chaos;
  orderScore.textContent = order;
  copy.disabled = pending > 0;
  copyStatus.textContent = "";

  if (pending === 1) {
    outcome.textContent = "Falta 1 objetivo por registrar.";
  } else if (pending > 1) {
    outcome.textContent = `Faltan ${pending} objetivos por registrar.`;
  } else if (chaos >= 2) {
    outcome.textContent = "Victoria de la Gran Horda.";
  } else if (order >= 2) {
    outcome.textContent = "Victoria de la Última Alianza.";
  } else {
    outcome.textContent = "Empate en Falkenheim.";
  }
}

form.addEventListener("change", () => {
  updateScore();
  try {
    const values = Object.fromEntries(objectives.map(objective => [objective.id, objective.value]));
    localStorage.setItem(storageKey, JSON.stringify(values));
  } catch {
    // A storage error does not affect the current result.
  }
});

copy.addEventListener("click", async () => {
  const result = `La Marcha de los Condenados · Caos ${chaosScore.textContent} – ${orderScore.textContent} Orden. ${outcome.textContent}`;
  try {
    await navigator.clipboard.writeText(result);
    copyStatus.textContent = "Resultado copiado.";
  } catch {
    copyStatus.textContent = result;
  }
});

const print = document.querySelector("#print");
print.hidden = false;
print.addEventListener("click", () => window.print());
restoreScore();
updateScore();
