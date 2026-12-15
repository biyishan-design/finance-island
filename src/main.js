import questions from "../data/questions/high-level/finance-island-high-level-questions-115-batch1-final-v3.json";
import conceptMapping from "../data/concepts/high-level/question-concept-mapping-115-batch1.json";
import conceptIndex from "../data/concepts/high-level/concept-index-115-batch1.json";
import conceptKnowledge from "../data/concepts/high-level/concept-knowledge-base-115-batch1.json";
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
  try { const data = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; return { wrong: data.wrong || {}, history: data.history || [], card_records: data.card_records || [] }; }
  catch { return { wrong: {}, history: [], card_records: [] }; }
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
        <article class="mini-card personal-record-card"><span class="mini-icon">▤</span><div><h3>個人記錄</h3><p>集中管理錯題重刷與觀念圖卡。</p><button class="text-button" id="personal-records-btn">開啟個人記錄 <span>→</span></button></div></article>
      </section>
      <footer>FINANCE ISLAND <span>｜學習資料儲存於此裝置</span></footer>
    </main>`;
  document.querySelector("#setup-form").addEventListener("submit", startQuiz);
  document.querySelector("#personal-records-btn").addEventListener("click", renderPersonalRecords);
}
function startQuiz(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const settings = { subject: form.get("subject"), period: form.get("period"), count: Number(form.get("count")), random: form.get("random") === "on", repeat: form.get("repeat") === "on" };
  let pool = filteredQuestions(settings);
  if (settings.random) pool = shuffle(pool);
  else pool = [...pool].sort((a,b) => a.question_id.localeCompare(b.question_id));
  if (!pool.length) return;
  const selected = settings.repeat && pool.length
    ? Array.from({ length: settings.count }, () => pool[Math.floor(Math.random() * pool.length)])
    : pool.slice(0, Math.min(settings.count, pool.length));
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
  const sessionDate = new Date().toISOString();
  const sessionId = `session-${Date.now()}`;
  const conceptSnapshot = buildConceptSnapshot(state.answers);
  if (state.answers.some(answer => !answer.is_correct)) {
    progress.card_records.unshift({ id: sessionId, date: sessionDate, score, total: state.quiz.length, subject: state.settings.subject, period: state.settings.period, wrong_count: state.answers.filter(answer => !answer.is_correct).length, wrong_question_ids: state.answers.filter(answer => !answer.is_correct).map(answer => answer.question_id), concepts: conceptSnapshot });
    progress.card_records = progress.card_records.slice(0, 100);
  }
  progress.history.unshift({ id: sessionId, date: sessionDate, score, total: state.quiz.length, subject: state.settings.subject, period: state.settings.period });
  progress.history = progress.history.slice(0, 30);
  saveProgress(progress);
  state.screen = "result";
  app.innerHTML = `
    <header class="topbar"><span class="brand"><span class="brand-mark">FI</span><span>FINANCE <b>ISLAND</b></span></span><span class="top-note">PRACTICE COMPLETED</span></header>
    <main class="result-page"><section class="result-card"><div class="eyebrow">NICE WORK · SESSION COMPLETE</div><div class="score">${score}<span> / ${state.quiz.length}</span></div><h1>${score / state.quiz.length >= .8 ? "表現很棒！繼續保持。" : "每一次練習，都是進步。"} </h1><p>本次正確率 ${Math.round(score / state.quiz.length * 100)}%</p><div class="result-actions"><button class="primary-button" id="concept-summary">整理本次錯題觀念</button><button class="secondary-button" id="personal-records">前往個人記錄</button><button class="secondary-button" id="review">檢視本次答案</button><button class="secondary-button" id="home">返回首頁</button></div></section></main>`;
  document.querySelector("#home").addEventListener("click", renderHome);
  document.querySelector("#review").addEventListener("click", renderReview);
  document.querySelector("#concept-summary").addEventListener("click", renderConceptSummary);
  document.querySelector("#personal-records").addEventListener("click", renderPersonalRecords);
}

function renderConceptSummary(page = 0) {
  const wrongAnswers = state.answers.filter(answer => !answer.is_correct);
  if (!wrongAnswers.length) {
    app.innerHTML = `
      <header class="topbar"><button class="back-link" id="back-result">← 返回首頁</button><span class="brand">FINANCE <b>ISLAND</b></span></header>
      <main class="review-page"><section class="concept-cover"><div class="eyebrow">MISTAKE TO BLOOM</div><h1>這次沒有錯題！</h1><p>太好了，本次測驗沒有需要補強的錯題觀念。</p></section></main>`;
    document.querySelector("#back-result").addEventListener("click", renderHome);
    return;
  }
  const mappingByQuestion = new Map(conceptMapping.mappings.map(item => [item.question_id, item]));
  const conceptById = new Map(conceptIndex.concepts.map(item => [item.concept_id, item]));
  const knowledgeById = new Map(conceptKnowledge.concepts.map(item => [item.concept_id, item]));
  const grouped = new Map();
  for (const answer of wrongAnswers) {
    const mapping = mappingByQuestion.get(answer.question_id);
    const q = questions.find(item => item.question_id === answer.question_id);
    for (const conceptId of (mapping?.concept_ids || [])) {
      if (!grouped.has(conceptId)) grouped.set(conceptId, { concept: conceptById.get(conceptId), knowledge: knowledgeById.get(conceptId), questionIds: [], subjectId: q?.subject_id });
      grouped.get(conceptId).questionIds.push(answer.question_id);
    }
  }
  const items = [...grouped.values()].filter(item => item.concept);
  const pageCount = Math.min(3, Math.max(1, Math.ceil(items.length / 8)));
  const pageSize = Math.ceil(items.length / pageCount);
  const safePage = Math.min(page, pageCount - 1);
  const visible = items.slice(safePage * pageSize, (safePage + 1) * pageSize);
  const subjectNames = { investment: "投資學", financial_analysis: "財務分析", securities_law: "證券交易相關法規與實務" };
  app.innerHTML = `
    <header class="topbar"><button class="back-link" id="back-result">← 返回測驗結果</button><span class="brand">FINANCE <b>ISLAND</b></span><span class="top-note">MISTAKE TO BLOOM</span></header>
    <main class="review-page concept-page">
      <section class="concept-cover"><div class="eyebrow">YOUR SESSION REVIEW</div><h1>本次錯題觀念總整理</h1><p>本次答錯 <b>${wrongAnswers.length}</b> 題，整理出 <b>${items.length}</b> 個待複習觀念。</p><span class="concept-status">考點分類為 AI 建議，尚待人工覆核</span></section>
      <section class="concept-sheet">
        <div class="concept-sheet-head"><span>FINANCE BLOOM · CONCEPT NOTES</span><b>0${safePage + 1} / 0${pageCount}</b></div>
        <div class="concept-grid">${visible.map((item,index)=>`
          <article class="concept-note">
            <span class="concept-number">${String(safePage * pageSize + index + 1).padStart(2,"0")}</span>
            <div class="concept-note-body"><h2>${escapeHTML(item.concept.title)}</h2><p>${subjectNames[item.subjectId] || item.subjectId} · 本次涉及 ${item.questionIds.length} 題</p>${item.knowledge ? `<ul>${(item.knowledge.key_points || []).slice(0,3).map(point => `<li>${escapeHTML(point)}</li>`).join("")}</ul>${item.knowledge.formula ? `<div class="concept-formula"><b>公式</b>：${escapeHTML(item.knowledge.formula)}</div>` : ""}${item.knowledge.example ? `<div class="concept-example"><b>例</b>：${escapeHTML(item.knowledge.example)}</div>` : ""}${item.knowledge.common_confusions?.length ? `<div class="concept-confusion"><b>易混淆</b>：${escapeHTML(item.knowledge.common_confusions[0])}</div>` : ""}` : `<span class="concept-pending">重點待整理</span>`}<small>相關題號：${item.questionIds.map(id => escapeHTML(id.split("-").slice(-1)[0])).join("、")}</small></div>
          </article>`).join("")}</div>
        <div class="concept-pagination">
          <button class="secondary-button" id="prev-page" ${safePage === 0 ? "disabled" : ""}>上一頁</button>
          <span>第 ${safePage + 1} / ${pageCount} 頁</span>
          <button class="secondary-button" id="print-page">列印／存成 PDF</button>
          <button class="primary-button" id="next-page" ${safePage >= pageCount - 1 ? "disabled" : ""}>下一頁</button>
        </div>
      </section>
      <p class="concept-disclaimer">觀念內容為 AI 輔助草稿，尚待人工覆核；未整理的考點會標示待整理。法規門檻、期限及比率請以考試適用版本核對。</p>
    </main>`;
  document.querySelector("#back-result").addEventListener("click", renderHome);
  document.querySelector("#print-page").addEventListener("click", () => window.print());
  document.querySelector("#prev-page").addEventListener("click", () => renderConceptSummary(safePage - 1));
  document.querySelector("#next-page").addEventListener("click", () => renderConceptSummary(safePage + 1));
}

function renderReview() {
  const rows = state.quiz.map((q,i) => ({ q, a: state.answers[i] }));
  app.innerHTML = `<header class="topbar"><button class="back-link" id="home">← 返回首頁</button><span class="brand">FINANCE <b>ISLAND</b></span></header><main class="review-page"><div class="eyebrow">ANSWER REVIEW</div><h1>本次作答檢視</h1>${rows.map(({q,a},i)=>`<article class="review-item"><div class="review-title"><b>Q${i+1}.</b> ${escapeHTML(q.question_text)}</div><p class="${a.is_correct?"correct":"incorrect"}">你的答案：${a.selected_answer}　｜　正確答案：${a.correct_answer}　${a.is_correct?"✓":"✕"}</p></article>`).join("")}<button class="primary-button" id="home-bottom">返回首頁</button></main>`;
  document.querySelector("#home").addEventListener("click",renderHome);
  document.querySelector("#home-bottom").addEventListener("click",renderHome);
}
function renderPersonalRecords() {
  const progress = readProgress();
  const wrongCount = Object.keys(progress.wrong).length;
  const cards = progress.card_records || [];
  app.innerHTML = `
    <header class="topbar"><button class="back-link" id="home">← 返回首頁</button><span class="brand">FINANCE <b>ISLAND</b></span><span class="top-note">MY LEARNING RECORDS</span></header>
    <main class="review-page personal-records-page">
      <div class="eyebrow">MY STUDY SPACE</div><h1>個人記錄</h1><p class="hint">把需要加強的題目與每次測驗整理出的觀念圖卡，收在自己的學習紀錄裡。</p>
      <section class="record-hub-grid">
        <article class="record-hub-card"><span class="mini-icon">↻</span><h2>錯題重刷</h2><strong>${wrongCount}</strong><p>目前累積待複習題目</p><button class="primary-button" id="retry-wrong" ${wrongCount ? "" : "disabled"}>開始錯題重刷</button><button class="text-button" id="view-wrong">查看錯題清單 →</button></article>
        <article class="record-hub-card"><span class="mini-icon">▧</span><h2>圖卡記錄區</h2><strong>${cards.length}</strong><p>已保存的錯題觀念總整理</p><button class="primary-button" id="view-cards">查看圖卡記錄</button></article>
      </section>
      <section class="record-secondary"><h2>測驗歷史</h2><p>最近完成的測驗：${progress.history.length} 次</p><button class="text-button" id="view-history">查看學習紀錄 →</button></section>
    </main>`;
  document.querySelector("#home").addEventListener("click", renderHome);
  document.querySelector("#retry-wrong").addEventListener("click", startWrongRetry);
  document.querySelector("#view-wrong").addEventListener("click", renderWrong);
  document.querySelector("#view-cards").addEventListener("click", renderCardRecords);
  document.querySelector("#view-history").addEventListener("click", renderHistory);
}

function startWrongRetry() {
  const progress = readProgress();
  const pool = Object.keys(progress.wrong).map(id => questions.find(q => q.question_id === id)).filter(Boolean);
  if (!pool.length) return renderPersonalRecords();
  state = {
    screen: "quiz",
    quiz: shuffle(pool),
    index: 0,
    answers: [],
    selected: "",
    settings: { subject: "all", period: "all", count: pool.length, random: true, repeat: false },
    retryMode: true
  };
  renderQuestion();
}

function buildConceptSnapshot(answers) {
  const mappingByQuestion = new Map(conceptMapping.mappings.map(item => [item.question_id, item]));
  const conceptById = new Map(conceptIndex.concepts.map(item => [item.concept_id, item]));
  const knowledgeById = new Map(conceptKnowledge.concepts.map(item => [item.concept_id, item]));
  const grouped = new Map();
  for (const answer of answers.filter(item => !item.is_correct)) {
    const mapping = mappingByQuestion.get(answer.question_id);
    const q = questions.find(item => item.question_id === answer.question_id);
    for (const conceptId of (mapping?.concept_ids || [])) {
      if (!grouped.has(conceptId)) grouped.set(conceptId, {
        concept_id: conceptId,
        title: conceptById.get(conceptId)?.title || conceptId,
        subject_id: q?.subject_id || "",
        question_ids: [],
        knowledge: knowledgeById.get(conceptId) ? JSON.parse(JSON.stringify(knowledgeById.get(conceptId))) : null
      });
      grouped.get(conceptId).question_ids.push(answer.question_id);
    }
  }
  return [...grouped.values()];
}

function renderCardRecords() {
  const cards = readProgress().card_records || [];
  app.innerHTML = `
    <header class="topbar"><button class="back-link" id="records">← 返回個人記錄</button><span class="brand">FINANCE <b>ISLAND</b></span></header>
    <main class="review-page"><div class="eyebrow">SAVED CONCEPT CARDS</div><h1>圖卡記錄區</h1>
    <p class="hint">每次測驗完成後，系統會保存當次錯題觀念整理。保存內容不會因日後題庫更新而改變。</p>
    ${cards.length ? cards.map(card => `<article class="review-item saved-card-row"><div><b>${new Date(card.date).toLocaleString("zh-TW")}</b><p>${escapeHTML(subjectLabel(card.subject))}｜${card.wrong_count} 題錯題｜${card.concepts.length} 個觀念</p></div><button class="text-button" data-card-id="${escapeHTML(card.id)}">開啟圖卡 →</button></article>`).join("") : "<p class='empty-state'>目前還沒有圖卡。完成一份測驗並產生錯題觀念整理後，就會保存在這裡。</p>"}
    </main>`;
  document.querySelector("#records").addEventListener("click", renderPersonalRecords);
  document.querySelectorAll("[data-card-id]").forEach(button => button.addEventListener("click", () => renderSavedCard(button.dataset.cardId)));
}

function renderSavedCard(cardId, page = 0) {
  const card = (readProgress().card_records || []).find(item => item.id === cardId);
  if (!card) return renderCardRecords();
  renderConceptItems(card.concepts, card.wrong_count, page, () => renderCardRecords(), "已保存的錯題觀念圖卡");
}

function renderConceptItems(items, wrongCount, page, backAction, heading) {
  if (!items.length) {
    app.innerHTML = `<header class="topbar"><button class="back-link" id="back">← 返回</button><span class="brand">FINANCE <b>ISLAND</b></span></header><main class="review-page"><section class="concept-cover"><h1>這次沒有錯題！</h1><p>本次測驗沒有需要補強的錯題觀念。</p></section></main>`;
    document.querySelector("#back").addEventListener("click", backAction);
    return;
  }
  const pageCount = Math.min(3, Math.max(1, Math.ceil(items.length / 8)));
  const pageSize = Math.ceil(items.length / pageCount);
  const safePage = Math.min(page, pageCount - 1);
  const visible = items.slice(safePage * pageSize, (safePage + 1) * pageSize);
  const subjectNames = { investment: "投資學", financial_analysis: "財務分析", securities_law: "證券交易相關法規與實務" };
  app.innerHTML = `
    <header class="topbar"><button class="back-link" id="back">← 返回圖卡記錄</button><span class="brand">FINANCE <b>ISLAND</b></span><span class="top-note">MISTAKE TO BLOOM</span></header>
    <main class="review-page concept-page">
      <section class="concept-cover"><div class="eyebrow">SAVED SESSION REVIEW</div><h1>${escapeHTML(heading)}</h1><p>本次答錯 <b>${wrongCount}</b> 題，整理出 <b>${items.length}</b> 個待複習觀念。</p><span class="concept-status">AI 輔助整理，內容尚待人工覆核</span></section>
      <section class="concept-sheet"><div class="concept-sheet-head"><span>FINANCE BLOOM · CONCEPT NOTES</span><b>0${safePage + 1} / 0${pageCount}</b></div>
      <div class="concept-grid">${visible.map((item,index)=>`
        <article class="concept-note"><span class="concept-number">${String(safePage * pageSize + index + 1).padStart(2,"0")}</span>
          <div class="concept-note-body"><h2>${escapeHTML(item.title)}</h2><p>${subjectNames[item.subject_id] || item.subject_id} · 本次涉及 ${item.question_ids.length} 題</p>
          ${item.knowledge ? `<ul>${(item.knowledge.key_points || []).slice(0,3).map(point => `<li>${escapeHTML(point)}</li>`).join("")}</ul>${item.knowledge.formula ? `<div class="concept-formula"><b>公式</b>：${escapeHTML(item.knowledge.formula)}</div>` : ""}${item.knowledge.example ? `<div class="concept-example"><b>例</b>：${escapeHTML(item.knowledge.example)}</div>` : ""}${item.knowledge.common_confusions?.length ? `<div class="concept-confusion"><b>易混淆</b>：${escapeHTML(item.knowledge.common_confusions[0])}</div>` : ""}` : "<span class='concept-pending'>重點待整理</span>"}
          <small>相關題數：${item.question_ids.length}</small></div></article>`).join("")}</div>
      <div class="concept-pagination"><button class="secondary-button" id="prev-page" ${safePage === 0 ? "disabled" : ""}>上一頁</button><span>第 ${safePage + 1} / ${pageCount} 頁</span><button class="secondary-button" id="print-page">列印／存成 PDF</button><button class="primary-button" id="next-page" ${safePage >= pageCount - 1 ? "disabled" : ""}>下一頁</button></div></section>
      <p class="concept-disclaimer">觀念內容為 AI 輔助草稿，尚待人工覆核；法規門檻、期限及比率請以考試適用版本核對。</p>
    </main>`;
  document.querySelector("#back").addEventListener("click", backAction);
  document.querySelector("#print-page").addEventListener("click", () => window.print());
  document.querySelector("#prev-page").addEventListener("click", () => renderConceptItems(items, wrongCount, safePage - 1, backAction, heading));
  document.querySelector("#next-page").addEventListener("click", () => renderConceptItems(items, wrongCount, safePage + 1, backAction, heading));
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
