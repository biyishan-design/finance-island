import questions from "../data/questions/high-level/finance-island-high-level-questions-115-batch1-final-v3.json";
import "./style.css";

const app = document.querySelector("#app");
const SUBJECTS = [
  { id: "all", label: "全部科目" },
  { id: "investment", label: "投資學" },
  { id: "financial_analysis", label: "財務分析" },
  { id: "securities_law", label: "證券交易相關法規與實務" },
];
const PERIODS = [
  { id: "all", label: "全部考期" },
  { id: "115-02", label: "115 年第 2 次" },
  { id: "115-03", label: "115 年第 3 次" },
];
const STORAGE_KEY = "finance-island-progress-v1";
let state = { screen: "home", quiz: [], index: 0, answers: [], selected: "", settings: null };

const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

function readProgress() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { wrong: {}, history: [] }; }
  catch { return { wrong: {}, history: [] }; }
}
function saveProgress(progress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}
function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function subjectLabel(id) {
  return SUBJECTS.find((item) => item.id === id)?.label || id;
}
function filteredQuestions(settings) {
  return questions.filter((q) =>
    (settings.subject === "all" || q.subject_id === settings.subject) &&
    (settings.period === "all" || q.question_id.includes(settings.period.replace("-", "-")))
  );
}
function renderHome() {
  const progress = readProgress();
  const wrongCount = Object.keys(progress.wrong).length;
  app.innerHTML = `
    <header class="topbar"><a class="brand" href="#" aria-label="FINANCE ISLAND 首頁"><span class="brand-mark">FI</span><span>FINANCE <b>ISLAND</b></span></a><span class="top-note">YOUR FINANCIAL LEARNING JOURNEY</span></header>
    <main class="page">
      <section class="hero">
        <div class="eyebrow">WELCOME TO YOUR STUDY ISLAND</div>
        <h1>把每一次練習，<br><em>變成進步的累積。</em></h1>
        <p>從官方歷屆試題出發，建立自己的金融證照實力。</p>
        <div class="hero-stats"><div><strong>300</strong><span>官方題目資料</span></div><div><strong>3</strong><span>專業科目</span></div><div><strong>${wrongCount}</strong><span>待複習題目</span></div></div>
      </section>
      <section class="panel">
        <div class="section-heading"><div><span class="eyebrow">START PRACTICING</span><h2>建立練習</h2></div><span class="step-pill">01 / SETUP</span></div>
        <form id="setup-form" class="setup-grid">
          <label>選擇科目<select name="subject">${SUBJECTS.map(s => `<option value="${s.id}">${s.label}</option>`).join("")}</select></label>
          <label>選擇考期<select name="period">${PERIODS.map(p => `<option value="${p.id}">${p.label}</option>`).join("")}</select></label>
          <label>練習題數<select name="count">${[10,20,30,40,50].map(n => `<option value="${n}">${n} 題</option>`).join("")}</select></label>
          <label class="check-label"><input type="checkbox" name="random" checked /> 隨機排列題目</label>\n          <label class="check-label"><input type="checkbox" name="repeat" /> 允許重複出題（題數超過可用題目時）</label>
          <button class="primary-button" type="submit">開始練習 <span>→</span></button>
        </form>
        <p class="hint">題目依目前已匯入的 115 年第 2、3 次官方試題資料提供。題目分類仍在人工覆核中。</p>
      </section>
      <section class="bottom-grid">
        <article class="mini-card"><span class="mini-icon">✦</span><div><h3>錯題複習</h3><p>整理每次練習答錯的題目。</p><button class="text-button" id="wrong-btn">查看錯題 <span>→</span></button></div></article>
        <article class="mini-card"><span class="mini-icon">↗</span><div><h3>學習紀錄</h3><p>回顧最近的練習成果。</p><button class="text-button" id="history-btn">查看紀錄 <span>→</span></button></div></article>
      </section>
      <footer>FINANCE ISLAND <span>｜學習資料儲存於此裝置</span></footer>
    </main>`;
  document.querySelector("#setup-form").addEventListener("submit", startQuiz);
  document.querySelector("#wrong-btn").addEventListener("click", renderWrong);
  document.querySelector("#history-btn").addEventListener("click", renderHistory);
}
function startQuiz(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const settings = { subject: form.get("subject"), period: form.get("period"), count: Number(form.get("count")), random: form.get("random") === "on", repeat: form.get("repeat") === "on" };
  let pool = filteredQuestions(settings);
  if (settings.random) pool = shuffle(pool);
  else pool = [...pool].sort((a,b) => a.question_id.localeCompare(b.question_id));
  if (!pool.length) return;
  const selected = settings.repeat && pool.length\n    ? Array.from({ length: settings.count }, () => pool[Math.floor(Math.random() * pool.length)])\n    : pool.slice(0, Math.min(settings.count, pool.length));
  state = { screen: "quiz", quiz: selected, index: 0, answers: [], selected: "", settings };
  renderQuestion();
}
function renderQuestion() {
  const q = state.quiz[state.index];
  const progress = ((state.index + 1) / state.quiz.length) * 100;
  app.innerHTML = `
    <header class="topbar"><button class="back-link" id="exit">← 離開測驗</button><span class="brand"><span class="brand-mark">FI</span><span>FINANCE <b>ISLAND</b></span></span><span class="top-note">PRACTICE MODE</span></header>
    <main class="quiz-page">
      <div class="quiz-meta"><span>${escapeHTML(subjectLabel(q.subject_id))}</span><span>第 ${state.index + 1} / ${state.quiz.length} 題</span></div>
      <div class="progress-track"><div style="width:${progress}%"></div></div>
      <section class="question-panel">
        <div class="question-kicker">QUESTION ${String(state.index + 1).padStart(2,"0")} <span>｜ ${escapeHTML(q.question_id.replace("high-","").replaceAll("-"," / "))}</span></div>
        <h1>${escapeHTML(q.question_text)}</h1>
        <div class="options">${Object.entries(q.options).map(([key,value]) => `<button class="option ${state.selected === key ? "chosen" : ""}" data-answer="${key}"><span class="option-key">${key}</span><span>${escapeHTML(value)}</span></button>`).join("")}</div>
        <div class="quiz-actions"><span class="hint">選擇一個答案後即可繼續</span><button class="primary-button" id="next" ${state.selected ? "" : "disabled"}>${state.index === state.quiz.length - 1 ? "查看結果" : "下一題"} <span>→</span></button></div>
      </section>
    </main>`;
  document.querySelector("#exit").addEventListener("click", () => { if (confirm("確定離開？本次尚未完成的作答不會保存。")) renderHome(); });
  document.querySelectorAll("[data-answer]").forEach(button => button.addEventListener("click", () => { state.selected = button.dataset.answer; renderQuestion(); }));
  document.querySelector("#next").addEventListener("click", nextQuestion);
}
function nextQuestion() {
  if (!state.selected) return;
  const q = state.quiz[state.index];
  state.answers.push({ question_id: q.question_id, selected_answer: state.selected, correct_answer: q.correct_answer, is_correct: state.selected === q.correct_answer });
  state.selected = "";
  if (state.index < state.quiz.length - 1) { state.index++; renderQuestion(); }
  else finishQuiz();
}
function finishQuiz() {
  const score = state.answers.filter(a => a.is_correct).length;
  const progress = readProgress();
  for (const answer of state.answers) {
    if (!answer.is_correct) {
      const previous = progress.wrong[answer.question_id] || { count: 0 };
      progress.wrong[answer.question_id] = { count: previous.count + 1, selected_answer: answer.selected_answer, last_seen: new Date().toISOString() };
    } else if (progress.wrong[answer.question_id]) {
      delete progress.wrong[answer.question_id];
    }
  }
  progress.history.unshift({ date: new Date().toISOString(), score, total: state.quiz.length, subject: state.settings.subject, period: state.settings.period });
  progress.history = progress.history.slice(0, 30);
  saveProgress(progress);
  state.screen = "result";
  app.innerHTML = `
    <header class="topbar"><span class="brand"><span class="brand-mark">FI</span><span>FINANCE <b>ISLAND</b></span></span><span class="top-note">PRACTICE COMPLETED</span></header>
    <main class="result-page"><section class="result-card"><div class="eyebrow">NICE WORK · SESSION COMPLETE</div><div class="score">${score}<span> / ${state.quiz.length}</span></div><h1>${score / state.quiz.length >= .8 ? "表現很棒！繼續保持。" : "每一次練習，都是進步。"} </h1><p>本次正確率 ${Math.round(score / state.quiz.length * 100)}%</p><div class="result-actions"><button class="primary-button" id="review">檢視本次答案</button><button class="secondary-button" id="home">返回首頁</button></div></section></main>`;
  document.querySelector("#home").addEventListener("click", renderHome);
  document.querySelector("#review").addEventListener("click", renderReview);
}
function renderReview() {
  const rows = state.quiz.map((q,i) => ({ q, a: state.answers[i] }));
  app.innerHTML = `<header class="topbar"><button class="back-link" id="home">← 返回首頁</button><span class="brand">FINANCE <b>ISLAND</b></span></header><main class="review-page"><div class="eyebrow">ANSWER REVIEW</div><h1>本次作答檢視</h1>${rows.map(({q,a},i)=>`<article class="review-item"><div class="review-title"><b>Q${i+1}.</b> ${escapeHTML(q.question_text)}</div><p class="${a.is_correct?"correct":"incorrect"}">你的答案：${a.selected_answer}　｜　正確答案：${a.correct_answer}　${a.is_correct?"✓":"✕"}</p></article>`).join("")}<button class="primary-button" id="home-bottom">返回首頁</button></main>`;
  document.querySelector("#home").addEventListener("click",renderHome);
  document.querySelector("#home-bottom").addEventListener("click",renderHome);
}
function renderWrong() {
  const progress = readProgress();
  const ids = Object.keys(progress.wrong);
  const rows = ids.map(id => ({ q: questions.find(q => q.question_id === id), record: progress.wrong[id] })).filter(x => x.q);
  app.innerHTML = `<header class="topbar"><button class="back-link" id="home">← 返回首頁</button><span class="brand">FINANCE <b>ISLAND</b></span></header><main class="review-page"><div class="eyebrow">WRONG ANSWERS</div><h1>錯題複習</h1><p class="hint">目前累積 ${rows.length} 題錯題。答對後會自動從錯題清單移除。</p>${rows.length ? rows.map(({q,record})=>`<article class="review-item"><div class="review-title">${escapeHTML(q.question_text)}</div><p>科目：${escapeHTML(subjectLabel(q.subject_id))}｜錯誤累計：${record.count} 次｜正確答案：${q.correct_answer}</p></article>`).join("") : "<p class='empty-state'>目前沒有待複習錯題，繼續保持！</p>"}<button class="primary-button" id="home-bottom">返回首頁</button></main>`;
  document.querySelector("#home").addEventListener("click",renderHome);
  document.querySelector("#home-bottom").addEventListener("click",renderHome);
}
function renderHistory() {
  const history = readProgress().history;
  app.innerHTML = `<header class="topbar"><button class="back-link" id="home">← 返回首頁</button><span class="brand">FINANCE <b>ISLAND</b></span></header><main class="review-page"><div class="eyebrow">STUDY HISTORY</div><h1>學習紀錄</h1>${history.length ? history.map(h=>`<article class="review-item history-row"><div><b>${new Date(h.date).toLocaleString("zh-TW")}</b><p>${escapeHTML(subjectLabel(h.subject))}｜${escapeHTML(h.period)}</p></div><strong>${h.score} / ${h.total}</strong></article>`).join("") : "<p class='empty-state'>完成第一次測驗後，紀錄就會出現在這裡。</p>"}<button class="primary-button" id="home-bottom">返回首頁</button></main>`;
  document.querySelector("#home").addEventListener("click",renderHome);
  document.querySelector("#home-bottom").addEventListener("click",renderHome);
}
renderHome();
