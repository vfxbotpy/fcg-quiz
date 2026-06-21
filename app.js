const EXAM_ROUND_SIZE = 120;

const state = {
  pool: [],
  round: [],
  current: 0,
  score: 0,
  answers: [],
};

const els = {
  scoreLine: document.querySelector("#scoreLine"),
  progressBar: document.querySelector("#progressBar"),
  startView: document.querySelector("#startView"),
  bankInfo: document.querySelector("#bankInfo"),
  customForm: document.querySelector("#customForm"),
  customCount: document.querySelector("#customCount"),
  modeButtons: document.querySelectorAll(".mode-button"),
  questionCounter: document.querySelector("#questionCounter"),
  statement: document.querySelector("#statement"),
  trueButton: document.querySelector("#trueButton"),
  falseButton: document.querySelector("#falseButton"),
  feedback: document.querySelector("#feedback"),
  feedbackTitle: document.querySelector("#feedbackTitle"),
  correctAnswer: document.querySelector("#correctAnswer"),
  whyText: document.querySelector("#whyText"),
  principleText: document.querySelector("#principleText"),
  nextButton: document.querySelector("#nextButton"),
  restartButton: document.querySelector("#restartButton"),
  quizView: document.querySelector("#quizView"),
  resultView: document.querySelector("#resultView"),
  finalScore: document.querySelector("#finalScore"),
  finalMessage: document.querySelector("#finalMessage"),
  reviewList: document.querySelector("#reviewList"),
  retryMistakesButton: document.querySelector("#retryMistakesButton"),
  newRoundButton: document.querySelector("#newRoundButton"),
};

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function clampRoundSize(count, pool) {
  const parsed = Number.parseInt(count, 10);
  if (Number.isNaN(parsed)) return EXAM_ROUND_SIZE;
  return Math.max(1, Math.min(parsed, pool.length));
}

function showStart() {
  els.startView.hidden = false;
  els.quizView.hidden = true;
  els.resultView.hidden = true;
  els.scoreLine.textContent = "0 / 0";
  els.progressBar.style.width = "0%";
  els.customCount.max = window.FCG_QUESTIONS.length;
  els.bankInfo.textContent = `${window.FCG_QUESTIONS.length} questions disponibles dans la banque.`;
}

function beginRound(count = EXAM_ROUND_SIZE, customPool = null) {
  state.pool = customPool && customPool.length ? customPool : window.FCG_QUESTIONS;
  const roundSize = clampRoundSize(count, state.pool);
  state.round = shuffle(state.pool).slice(0, roundSize);
  state.current = 0;
  state.score = 0;
  state.answers = [];
  els.startView.hidden = true;
  els.quizView.hidden = false;
  els.resultView.hidden = true;
  renderQuestion();
}

function renderQuestion() {
  const question = state.round[state.current];
  const answered = state.answers.length;

  els.scoreLine.textContent = `${state.score} / ${answered}`;
  els.progressBar.style.width = `${(answered / state.round.length) * 100}%`;
  els.questionCounter.textContent = `Question ${state.current + 1} / ${state.round.length}`;
  els.statement.textContent = question.statement;

  els.feedback.hidden = true;
  els.nextButton.disabled = true;
  els.nextButton.textContent = state.current === state.round.length - 1 ? "Voir le score" : "Suivante";

  for (const button of [els.trueButton, els.falseButton]) {
    button.disabled = false;
    button.classList.remove("is-correct", "is-wrong", "is-muted");
  }
}

function selectAnswer(selected) {
  const question = state.round[state.current];
  const isCorrect = selected === question.answer;
  const selectedButton = selected === "A" ? els.trueButton : els.falseButton;
  const correctButton = question.answer === "A" ? els.trueButton : els.falseButton;

  if (isCorrect) state.score += 1;

  state.answers.push({
    id: question.id,
    selected,
    correct: isCorrect,
  });

  for (const button of [els.trueButton, els.falseButton]) {
    button.disabled = true;
    button.classList.add("is-muted");
  }

  correctButton.classList.remove("is-muted");
  correctButton.classList.add("is-correct");
  if (!isCorrect) {
    selectedButton.classList.remove("is-muted");
    selectedButton.classList.add("is-wrong");
  }

  els.feedbackTitle.textContent = isCorrect ? "Correct" : "Incorrect";
  els.feedback.className = `feedback ${isCorrect ? "correct" : "wrong"}`;
  els.correctAnswer.textContent = `Réponse: ${question.answerText}`;
  els.whyText.textContent = question.why;
  els.principleText.textContent = question.principle;
  els.feedback.hidden = false;

  els.scoreLine.textContent = `${state.score} / ${state.answers.length}`;
  els.progressBar.style.width = `${(state.answers.length / state.round.length) * 100}%`;
  els.nextButton.disabled = false;
}

function nextQuestion() {
  if (state.current < state.round.length - 1) {
    state.current += 1;
    renderQuestion();
    return;
  }
  renderResults();
}

function answerLabel(value) {
  return value === "A" ? "Vrai" : "Faux";
}

function renderResults() {
  const total = state.round.length;
  const percent = Math.round((state.score / total) * 100);
  els.quizView.hidden = true;
  els.resultView.hidden = false;
  els.finalScore.textContent = `${state.score} / ${total} · ${percent}%`;
  els.finalMessage.textContent =
    percent >= 80
      ? "Très solide. Les erreurs restantes sont parfaites pour une dernière passe ciblée."
      : percent >= 60
        ? "Bonne base. La correction complète va te montrer où resserrer les concepts."
        : "Il y a de la matière à reprendre, mais les explications sont là pour transformer le score en méthode.";

  els.reviewList.innerHTML = "";
  state.round.forEach((question, index) => {
    const answer = state.answers[index];
    const item = document.createElement("article");
    item.className = `review-item ${answer.correct ? "correct" : "wrong"}`;
    item.innerHTML = `
      <div class="review-meta">
        <span>Question ${index + 1}</span>
        <strong>${answer.correct ? "Correct" : "Incorrect"}</strong>
      </div>
      <p>${escapeHtml(question.statement)}</p>
      <p class="review-answer">Ta réponse: ${answerLabel(answer.selected)} · Réponse juste: ${question.answerText}</p>
      <p>${escapeHtml(question.why)}</p>
      <p class="review-principle">${escapeHtml(question.principle)}</p>
    `;
    els.reviewList.appendChild(item);
  });
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#039;",
    };
    return entities[char];
  });
}

function retryMistakes() {
  const mistakes = state.round.filter((_, index) => !state.answers[index].correct);
  beginRound(mistakes.length || EXAM_ROUND_SIZE, mistakes.length ? mistakes : window.FCG_QUESTIONS);
}

els.modeButtons.forEach((button) => {
  button.addEventListener("click", () => beginRound(button.dataset.count));
});
els.customForm.addEventListener("submit", (event) => {
  event.preventDefault();
  beginRound(els.customCount.value);
});
els.trueButton.addEventListener("click", () => selectAnswer("A"));
els.falseButton.addEventListener("click", () => selectAnswer("B"));
els.nextButton.addEventListener("click", nextQuestion);
els.restartButton.addEventListener("click", showStart);
els.newRoundButton.addEventListener("click", showStart);
els.retryMistakesButton.addEventListener("click", retryMistakes);

showStart();
