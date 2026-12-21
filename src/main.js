import questions from "../data/questions/high-level/finance-island-high-level-questions-115-batch1-final-v3.json";
import futuresQuestions from "../data/questions/futures/finance-island-futures-practice-batch1.json";
import futures115Law from "../data/questions/futures/futures-115-law.json";
import futures115Practice from "../data/questions/futures/futures-115-practice.json";
import investmentTrustQuestions from "../data/questions/investment-trust/investment-trust-115-03.json";
import investmentTrust11502乙科 from "../data/questions/investment-trust/investment-trust-115-02-乙科.json";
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
  try { const data = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; return { wrong: data.wrong || {}, history: data.history || [], card_records: data.card_records || [], owned_certificates: data.owned_certificates || [], rewards: data.rewards || [], points: Number(data.points) || 0, point_transactions: data.point_transactions || [] }; }
  catch { return { wrong: {}, history: [], card_records: [], owned_certificates: [], rewards: [], points: 0, point_transactions: [] }; }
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
  return SUBJECTS.find((item) => item.id === id)?.label || SUBJECT_LABELS[id] || id;
}
function filteredQuestions(settings) {
  const pool = settings.certificate_id === "futures"
    ? [...futures115Law, ...futures115Practice, ...futuresQuestions]
    : settings.certificate_id === "investment_trust"
      ? [...investmentTrustQuestions, ...investmentTrust11502乙科]
      : questions;
  return pool.filter((q) => {
    const isOriginal = q.source?.source_type === "original_practice";
    if (settings.certificate_id === "futures" && settings.source === "official" && isOriginal) return false;
    if (settings.certificate_id === "futures" && settings.source === "original" && !isOriginal) return false;
    if (settings.certificate_id === "investment_trust" && settings.exam_type && settings.exam_type !== "all" && q.exam_type !== settings.exam_type) return false;
    return (settings.subject === "all" || q.subject_id === settings.subject) &&
      (settings.period === "all" || q.question_id.includes(settings.period));
  });
}
function renderHome() {
 const p=readProgress(), wrong=Object.keys(p.wrong).length, cards=p.card_records.length, owned=p.owned_certificates.length;
 app.innerHTML=`<header class="topbar"><a class="brand" href="#"><span class="brand-mark">FI</span><span>FINANCE <b>ISLAND</b></span></a><span class="top-note">YOUR FINANCIAL LEARNING ISLAND</span><button class="back-link" id="backup-top">資料備份</button></header>
 <main class="page dashboard-page"><section class="hero dashboard-hero"><div class="eyebrow">WELCOME TO FINANCE ISLAND</div><h1>探索金融知識，<br><em>累積你的專業實力。</em></h1><p>從認識金融商品、探索證照，到練習題庫與收藏自己的努力。</p><div class="hero-stats"><div><strong>04</strong><span>學習入口</span></div><div><strong>${wrong}</strong><span>待複習錯題</span></div><div><strong>${p.points}</strong><span>我的積分</span></div></div></section>
 <section class="portal-grid">
 <button class="portal-card knowledge-portal" id="portal-knowledge"><span class="portal-index">01 / KNOWLEDGE</span><span class="portal-icon">✿</span><h2>金融知識</h2><p>從 ETF、債券、股票開始，建立金融商品觀念。</p><span class="portal-link">探索知識圖卡 →</span></button>
 <button class="portal-card certificate-portal" id="portal-certificates"><span class="portal-index">02 / CERTIFICATES</span><span class="portal-icon">▤</span><h2>金融證照</h2><p>認識常見金融證照、考取目的與職涯用途。</p><span class="portal-link">探索證照介紹 →</span></button>
 <button class="portal-card quiz-portal" id="portal-quiz"><span class="portal-index">03 / PRACTICE</span><span class="portal-icon">✎</span><h2>證照刷題</h2><p>選擇想準備的證照，進入專屬題庫練習。</p><span class="portal-link">開始題庫練習 →</span></button>
 <button class="portal-card island-portal" id="portal-island"><span class="portal-index">04 / MY ISLAND</span><span class="portal-icon">★</span><h2>我的證照島</h2><p>收藏已取得的證照，領取積分並兌換自己的獎勵。</p><span class="portal-link">管理我的成就 →</span></button></section>
 <section class="dashboard-personal"><div><span class="eyebrow">YOUR PROGRESS</span><h2>個人記錄</h2><p>錯題重刷、圖卡歷程與測驗紀錄都在這裡。</p></div><div class="dashboard-record-stats"><span>錯題 <b>${wrong}</b></span><span>圖卡 <b>${cards}</b></span><span>證照 <b>${owned}</b></span><button class="text-button" id="open-records">查看個人記錄 →</button></div></section><footer>FINANCE ISLAND <span>｜資料儲存於此裝置，可於個人記錄匯出備份</span></footer></main>`;
 ["portal-knowledge","portal-certificates","portal-quiz","portal-island","open-records","backup-top"].forEach((id,i)=>document.querySelector("#"+id).addEventListener("click",[renderKnowledgeHub,renderCertificateHub,renderQuizCertificateHub,renderCertificateIsland,renderPersonalRecords,renderPersonalRecords][i]));
}
function startQuiz(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const settings = { certificate_id: form.get("certificate_id") || "high_level", subject: form.get("subject"), period: form.get("period"), source: form.get("source") || "all", exam_type: form.get("exam_type") || "general", count: Number(form.get("count")), random: form.get("random") === "on", repeat: form.get("repeat") === "on" };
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
        <div class="question-kicker">QUESTION ${String(state.index + 1).padStart(2,"0")} <span>｜ ${escapeHTML(q.source?.source_type === "official_past_exam" ? `${q.source.exam_period} 官方歷屆試題${q.exam_type === "乙科" ? " · 乙科" : " · 一科／二科／三科"}` : q.source?.source_type === "original_practice" ? "原創練習題" : q.question_id.replace("high-","").replaceAll("-"," / "))}</span></div>
        <h1>${escapeHTML(q.question_text)}</h1>
        <div class="options">${Object.entries(q.options).map(([key,value]) => `<button class="option ${String(state.selected).split(",").includes(key) ? "chosen" : ""}" data-answer="${key}"><span class="option-key">${key}</span><span>${escapeHTML(value)}</span></button>`).join("")}</div>
        <div class="quiz-actions"><span class="hint">${Array.isArray(q.correct_answer) || String(q.correct_answer).includes(",") ? "本題為複選題，請選擇所有正確選項" : "選擇一個答案後即可繼續"}</span><button class="primary-button" id="next" ${state.selected ? "" : "disabled"}>${state.index === state.quiz.length - 1 ? "查看結果" : "下一題"} <span>→</span></button></div>
      </section>
    </main>`;
  document.querySelector("#exit").addEventListener("click", () => { if (confirm("確定離開？本次尚未完成的作答不會保存。")) renderHome(); });
  document.querySelectorAll("[data-answer]").forEach(button => button.addEventListener("click", () => { if (Array.isArray(q.correct_answer) || String(q.correct_answer).includes(",")) { const selected = String(state.selected).split(",").filter(Boolean); state.selected = selected.includes(button.dataset.answer) ? selected.filter(x => x !== button.dataset.answer).sort().join(",") : [...selected, button.dataset.answer].sort().join(","); } else { state.selected = button.dataset.answer; } renderQuestion(); }));
  document.querySelector("#next").addEventListener("click", nextQuestion);
}
function nextQuestion() {
  if (!state.selected) return;
  const q = state.quiz[state.index];
  state.answers.push({ question_id: q.question_id, selected_answer: state.selected, correct_answer: q.correct_answer, is_correct: String(state.selected).split(",").sort().join(",") === (Array.isArray(q.correct_answer) ? q.correct_answer : String(q.correct_answer).split(",")).sort().join(",") });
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
  if (state.answers.some(answer => !answer.is_correct)) {
    renderConceptSummary(0);
    return;
  }
  app.innerHTML = `
    <header class="topbar"><span class="brand"><span class="brand-mark">FI</span><span>FINANCE <b>ISLAND</b></span></span><span class="top-note">PRACTICE COMPLETED</span></header>
    <main class="result-page"><section class="result-card"><div class="eyebrow">NICE WORK · SESSION COMPLETE</div><div class="score">${score}<span> / ${state.quiz.length}</span></div><h1>${score / state.quiz.length >= .8 ? "表現很棒！繼續保持。" : "每一次練習，都是進步。"} </h1><p>本次正確率 ${Math.round(score / state.quiz.length * 100)}%</p><div class="result-actions"><button class="primary-button" id="concept-summary">整理本次錯題觀念</button><button class="secondary-button" id="personal-records">前往個人記錄</button><button class="secondary-button" id="review">檢視本次答案</button><button class="secondary-button" id="home">返回首頁</button></div></section></main>`;
  document.querySelector("#home").addEventListener("click", renderHome);
  document.querySelector("#review").addEventListener("click", renderReview);
  document.querySelector("#concept-summary").addEventListener("click", () => renderConceptSummary(0));
  document.querySelector("#personal-records").addEventListener("click", renderPersonalRecords);
}

async function downloadConceptPDF(){
  const button=document.querySelector("#download-pdf"); if(!button)return;
  const original=button.textContent; button.disabled=true; button.textContent="正在產生 PDF…";
  try{
    if(!window.html2pdf){
      await new Promise((resolve,reject)=>{const script=document.createElement("script");script.src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";script.onload=resolve;script.onerror=()=>reject(new Error("PDF 元件載入失敗，請確認網路連線後再試。"));document.head.appendChild(script);});
    }
    const target=document.querySelector(".concept-page");
    await window.html2pdf().set({margin:8,filename:`FINANCE-ISLAND-錯題觀念整理-${new Date().toISOString().slice(0,10)}.pdf`,image:{type:"jpeg",quality:0.96},html2canvas:{scale:2,useCORS:true,backgroundColor:"#ffffff"},jsPDF:{unit:"mm",format:"a4",orientation:"portrait"},pagebreak:{mode:["css","legacy"]}}).from(target).save();
  }catch(error){alert(error.message||"PDF 產生失敗，請稍後再試。");}
  finally{button.disabled=false;button.textContent=original;}
}
function renderResultScreen(score){app.innerHTML=`
<header class="topbar"><span class="brand"><span class="brand-mark">FI</span><span>FINANCE <b>ISLAND</b></span></span><span class="top-note">PRACTICE COMPLETED</span></header>
<main class="result-page"><section class="result-card"><div class="eyebrow">NICE WORK · SESSION COMPLETE</div><div class="score">${score}<span> / ${state.quiz.length}</span></div><h1>${score/state.quiz.length>=.8?"表現很棒！繼續保持。":"每一次練習，都是進步。"}</h1><p>本次正確率 ${Math.round(score/state.quiz.length*100)}%</p><div class="result-actions"><button class="primary-button" id="concept-summary">整理本次錯題觀念</button><button class="secondary-button" id="personal-records">前往個人記錄</button><button class="secondary-button" id="review">檢視本次答案</button><button class="secondary-button" id="home">返回首頁</button></div></section></main>`;
document.querySelector("#concept-summary").addEventListener("click",()=>renderConceptSummary(0));document.querySelector("#personal-records").addEventListener("click",renderPersonalRecords);document.querySelector("#review").addEventListener("click",renderReview);document.querySelector("#home").addEventListener("click",renderHome);}
function renderConceptSummary(page = 0) {
  page = Number.isFinite(page) ? Math.max(0, Math.floor(page)) : 0;
  const wrongAnswers = state.answers.filter(answer => !answer.is_correct);
  if (!wrongAnswers.length) {
    app.innerHTML = `
      <header class="topbar"><button class="back-link" id="back-result">← 返回首頁</button><span class="brand">FINANCE <b>ISLAND</b></span></header>
      <main class="review-page"><section class="concept-cover"><div class="eyebrow">MISTAKE TO BLOOM</div><h1>這次沒有錯題！</h1><p>太好了，本次測驗沒有需要補強的錯題觀念。</p></section></main>`;
    document.querySelector("#back-result").addEventListener("click", () => { const score=state.answers.filter(a=>a.is_correct).length; renderResultScreen(score); });
    return;
  }
  const mappingByQuestion = new Map(conceptMapping.mappings.map(item => [item.question_id, item]));
  const conceptById = new Map(conceptIndex.concepts.map(item => [item.concept_id, item]));
  const knowledgeById = new Map(conceptKnowledge.concepts.map(item => [item.concept_id, item]));
  const grouped = new Map();
  for (const answer of wrongAnswers) {
    const mapping = mappingByQuestion.get(answer.question_id);
    const q = questions.find(item => item.question_id === answer.question_id) || state.quiz.find(item => item.question_id === answer.question_id);
    for (const conceptId of (mapping?.concept_ids || [])) {
      if (!grouped.has(conceptId)) grouped.set(conceptId, { concept: conceptById.get(conceptId), knowledge: knowledgeById.get(conceptId), questionIds: [], subjectId: q?.subject_id });
      grouped.get(conceptId).questionIds.push(answer.question_id);
    }
  }
  let items = [...grouped.values()].filter(item => item.concept);
  // Every missed question gets a card, even if its concept mapping is not ready.
  const coveredQuestionIds = new Set(items.flatMap(item => item.questionIds));
  for (const answer of wrongAnswers) {
    if (coveredQuestionIds.has(answer.question_id)) continue;
    const q = questions.find(item => item.question_id === answer.question_id) || investmentTrustQuestions.find(item => item.question_id === answer.question_id) || investmentTrust11502乙科.find(item => item.question_id === answer.question_id) || futures115Law.find(item => item.question_id === answer.question_id) || futures115Practice.find(item => item.question_id === answer.question_id);
    items.push({
      concept: { title: q?.chapter_id ? "待整理考點｜" + q.chapter_id : "待整理考點" },
      knowledge: { key_points: [q?.question_text || "本題觀念尚待整理。", q?.correct_answer ? "正確答案：" + q.correct_answer : "正確答案待確認。"] },
      questionIds: [answer.question_id],
      subjectId: q?.subject_id || "其他"
    });
  }
  const pageSize = 8;
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const numericPage = Number(page);
  const requestedPage = Number.isFinite(numericPage) ? Math.floor(numericPage) : 0;
  const safePage = Math.min(pageCount - 1, Math.max(0, requestedPage));
  const visible = items.slice(safePage * pageSize, (safePage + 1) * pageSize);
  const subjectNames = { investment: "投資學", financial_analysis: "財務分析", securities_law: "證券交易相關法規與實務" };
  app.innerHTML = `
    <header class="topbar"><button class="back-link" id="back-result">← 返回測驗結果</button><span class="brand">FINANCE <b>ISLAND</b></span><span class="top-note">MISTAKE TO BLOOM</span></header>
    <main class="review-page concept-page">
      <section class="concept-cover"><div class="eyebrow">YOUR SESSION REVIEW</div><h1>本次錯題觀念總整理</h1><p>本次答錯 <b>${wrongAnswers.length}</b> 題，整理出 <b>${items.length}</b> 個待複習觀念。</p><span class="concept-status">考點分類為 AI 建議，尚待人工覆核</span></section>
      <section class="concept-sheet">
        <div class="concept-sheet-head"><span>FINANCE BLOOM · CONCEPT NOTES</span><b>${String(safePage + 1).padStart(2,"0")} / ${String(pageCount).padStart(2,"0")}</b></div>
        <div class="concept-grid">${visible.map((item,index)=>`
          <article class="concept-note">
            <span class="concept-number">${String(safePage * pageSize + index + 1).padStart(2,"0")}</span>
            <div class="concept-note-body"><h2>${escapeHTML(item.concept.title)}</h2><p>${subjectNames[item.subjectId] || item.subjectId} · 本次涉及 ${item.questionIds.length} 題</p>${item.knowledge ? `<ul>${(item.knowledge.key_points || []).slice(0,3).map(point => `<li>${escapeHTML(point)}</li>`).join("")}</ul>${item.knowledge.formula ? `<div class="concept-formula"><b>公式</b>：${escapeHTML(item.knowledge.formula)}</div>` : ""}${item.knowledge.example ? `<div class="concept-example"><b>例</b>：${escapeHTML(item.knowledge.example)}</div>` : ""}${item.knowledge.common_confusions?.length ? `<div class="concept-confusion"><b>易混淆</b>：${escapeHTML(item.knowledge.common_confusions[0])}</div>` : ""}` : `<span class="concept-pending">重點待整理</span>`}<small>相關題號：${item.questionIds.map(id => escapeHTML(id.split("-").slice(-1)[0])).join("、")}</small></div>
          </article>`).join("")}</div>
        <div class="concept-pagination">
          <button class="secondary-button" id="prev-page" ${safePage === 0 ? "disabled" : ""}>上一頁</button>
          <span>第 ${safePage + 1} / ${pageCount} 頁</span>
          <div class="concept-export-actions"><button class="secondary-button" id="print-page">列印</button><button class="primary-button" id="download-pdf">下載 PDF</button></div>
          <button class="primary-button" id="next-page" ${safePage >= pageCount - 1 ? "disabled" : ""}>下一頁</button>
        </div>
      </section>
      <p class="concept-disclaimer">觀念內容為 AI 輔助草稿，尚待人工覆核；未整理的考點會標示待整理。法規門檻、期限及比率請以考試適用版本核對。</p>
    </main>`;
  document.querySelector("#back-result").addEventListener("click", () => renderResultScreen(state.answers.filter(a => a.is_correct).length));
  document.querySelector("#print-page").addEventListener("click", () => window.print());
  document.querySelector("#download-pdf").addEventListener("click", downloadConceptPDF);
  document.querySelector("#prev-page").addEventListener("click", () => renderConceptSummary(safePage - 1));
  document.querySelector("#next-page").addEventListener("click", () => renderConceptSummary(safePage + 1));
}

function renderReview() {
  const rows = state.quiz.map((q,i) => ({ q, a: state.answers[i] }));
  app.innerHTML = `<header class="topbar"><button class="back-link" id="home">← 返回首頁</button><span class="brand">FINANCE <b>ISLAND</b></span></header><main class="review-page"><div class="eyebrow">ANSWER REVIEW</div><h1>本次作答檢視</h1>${rows.map(({q,a},i)=>`<article class="review-item"><div class="review-title"><b>Q${i+1}.</b> ${escapeHTML(q.question_text)}</div><p class="${a.is_correct?"correct":"incorrect"}">你的答案：${a.selected_answer}　｜　正確答案：${a.correct_answer}　${a.is_correct?"✓":"✕"}</p></article>`).join("")}<button class="primary-button" id="home-bottom">返回首頁</button></main>`;
  document.querySelector("#home").addEventListener("click",renderHome);
  document.querySelector("#home-bottom").addEventListener("click",renderHome);
}

const CERTIFICATES=[
{id:"high_level",name:"證券商高級業務員",short:"高業",ready:true},
{id:"junior_securities",name:"證券商業務員",short:"初業"},
{id:"investment_trust",name:"投信投顧業務員",short:"投信投顧",ready:true},
{id:"trust",name:"信託業業務人員",short:"信託"},
{id:"futures",name:"期貨商業務員",short:"期貨",ready:true},
{id:"bank_internal",name:"銀行內部控制與內部稽核",short:"銀行內控"},
{id:"life_insurance",name:"人身保險業務員",short:"人身保險"},
{id:"property_insurance",name:"財產保險業務員",short:"產險"},
{id:"ethics",name:"金融市場常識與職業道德",short:"職業道德"}];
const KNOWLEDGE=[
{title:"金融商品",desc:"認識常見金融工具與商品特性",items:["ETF 分類","ETF 不是一籃子就一定安全？","債券分類","股票分類","共同基金","金融衍生性商品","期貨保證金","選擇權損益"]},
{title:"投資觀念",desc:"建立投資分析與資產配置基礎",items:["ETF 怎麼選","債券價格與殖利率","股票怎麼交易","風險與報酬","資產配置","選擇權四種基本部位"]},
{title:"市場與交易",desc:"了解市場制度與常見交易機制",items:["ETF 配息","ETF 折價與溢價","股票交易制度","除權息","市場指數","期貨保證金"]}];
function shell(title,tag,body,backAction=renderHome,backLabel="返回上一層"){app.innerHTML=`<header class="topbar"><button class="back-link" id="go-back">← ${backLabel}</button><span class="brand">FINANCE <b>ISLAND</b></span><span class="top-note">${tag}</span></header><main class="review-page portal-subpage"><div class="eyebrow">${tag}</div><h1>${title}</h1>${body}</main><div class="bloom-mascot" id="bloom-mascot"><div class="bloom-speech" id="bloom-speech" aria-live="polite">喵～需要幫忙嗎？</div><button class="bloom-cat-button" id="bloom-cat" aria-label="點擊 Bloom 小貓聽它說話"><img data-mascot-src="${import.meta.env.BASE_URL}mascot/bloom-cat-head.webp.b64" alt="FINANCE BLOOM 貓咪吉祥物" /></button></div>`;const catImage=document.querySelector("#bloom-cat img");fetch(catImage.dataset.mascotSrc).then(r=>r.text()).then(data=>{catImage.src="data:image/webp;base64,"+data.trim();}).catch(()=>{});document.querySelector("#go-back").addEventListener("click",backAction);const lines=["喵～今天也要慢慢累積知識喔！","這個觀念先記起來，之後會很有用喵！","別急，拆成小步驟就會懂了喵。","休息一下再繼續也沒關係喵！","看到不懂的地方，就把它記進錯題本吧喵！"];let n=0;document.querySelector("#bloom-cat").addEventListener("click",()=>{document.querySelector("#bloom-speech").textContent=lines[n++%lines.length];});}
const SUBJECT_LABELS = {investment:"投資學",financial_analysis:"財務分析",securities_law:"證券交易相關法規與實務",law:"期貨交易法規",practice:"期貨交易理論與實務",it_law:"投信投顧相關法規",it_investment:"證券投資與財務分析",it_securities_law:"證券交易相關法規與實務",it_law_乙:"投信投顧相關法規乙科"};
const CERT_SUBJECTS = {
  high_level:[{id:"securities_law",name:"證券交易相關法規與實務"},{id:"investment",name:"投資學"},{id:"financial_analysis",name:"財務分析"}],
  trust:[{id:"trust_law",name:"信託法規"},{id:"trust_practice",name:"信託實務"}],
  bank_internal:[{id:"general",name:"一般金融"},{id:"consumer",name:"消費金融"}],
  life_insurance:[{id:"common",name:"共同科目"},{id:"professional",name:"專業科目"}],
  property_insurance:[{id:"common",name:"共同科目"},{id:"professional",name:"專業科目"}],
  ethics:[{id:"ethics",name:"金融市場常識與職業道德"}],
  investment_trust:[{id:"regulations",name:"法規與實務"},{id:"investment",name:"投資與分析"}],
  junior_securities:[{id:"securities_law",name:"證券交易相關法規與實務"},{id:"investment",name:"投資學"}],
  futures:[{id:"regulations",name:"法規與實務"},{id:"futures",name:"期貨交易與分析"}]
};
function renderKnowledgeHub(){
 const common=KNOWLEDGE.map((g,i)=>`<section class="catalog-section"><div class="catalog-heading"><h2>${g.title}</h2><p>${g.desc}</p></div><div class="catalog-grid">${g.items.map((x,j)=>`<button class="catalog-card" data-common="${escapeHTML(x)}"><span class="catalog-number">0${j+1}</span><b>${escapeHTML(x)}</b><span class="${["ETF 分類","ETF 不是一籃子就一定安全？","債券分類","股票分類","共同基金","金融衍生性商品","債券價格與殖利率","ETF 折價與溢價","期貨保證金","選擇權損益","選擇權四種基本部位","股票怎麼交易","股票交易制度","除權息","市場指數","風險與報酬","資產配置","ETF 配息"].includes(x)?"ready-pill":"placeholder-pill"}">${["ETF 分類","ETF 不是一籃子就一定安全？","債券分類","股票分類","共同基金","金融衍生性商品","債券價格與殖利率","ETF 折價與溢價"].includes(x)?"已完成":"待新增"}</span></button>`).join("")}</div></section>`).join("");
 const byCert=CERTIFICATES.map((c,i)=>`<button class="catalog-card certificate-knowledge-card" data-cert-knowledge="${c.id}"><span class="catalog-number">CERTIFICATE · 0${i+1}</span><b>${c.name}</b><span class="${c.id==="high_level"?"ready-pill":"placeholder-pill"}">${c.id==="high_level"?"已有考點整理":"分類架構"}</span><span class="catalog-card-hint">查看科目與考點 →</span></button>`).join("");
 shell("金融知識圖卡","FINANCE KNOWLEDGE",`<p class="page-intro">先選擇金融證照，再依科目與考點逐層查看圖卡；通用金融知識則可直接探索。</p><section class="catalog-section"><div class="catalog-heading"><h2>通用金融知識</h2><p>ETF、債券、股票與常見投資觀念。</p></div>${common}</section><section class="catalog-section"><div class="catalog-heading"><h2>依金融證照分類</h2><p>選擇證照後，再進入科目與所屬考點。</p></div><div class="catalog-grid">${byCert}</div></section>`);
 document.querySelectorAll("[data-common]").forEach(b=>b.addEventListener("click",()=>{const x=b.dataset.common;if(x==="ETF 分類"){window.location.href=`${import.meta.env.BASE_URL}knowledge/etf-types.html`;return;}if(x==="ETF 不是一籃子就一定安全？"){window.location.href=`${import.meta.env.BASE_URL}knowledge/etf-diversification-risk.html`;return;}if(x==="債券分類"){window.location.href=`${import.meta.env.BASE_URL}knowledge/bond-types.html`;return;}if(x==="股票分類"){window.location.href=`${import.meta.env.BASE_URL}knowledge/stock-types.html`;return;}if(x==="ETF 配息"){window.location.href=`${import.meta.env.BASE_URL}knowledge/etf-distributions.html`;return;}if(x==="資產配置"){window.location.href=`${import.meta.env.BASE_URL}knowledge/asset-allocation.html`;return;}if(x==="風險與報酬"){window.location.href=`${import.meta.env.BASE_URL}knowledge/risk-return.html`;return;}if(x==="市場指數"){window.location.href=`${import.meta.env.BASE_URL}knowledge/market-indices.html`;return;}if(x==="選擇權四種基本部位"){window.location.href=`${import.meta.env.BASE_URL}knowledge/options-payoff.html`;return;}if(x==="選擇權損益"){window.location.href=`${import.meta.env.BASE_URL}knowledge/options-payoff.html`;return;}if(x==="期貨保證金"){window.location.href=`${import.meta.env.BASE_URL}knowledge/futures-margin.html`;return;}if(x==="除權息"){window.location.href=`${import.meta.env.BASE_URL}knowledge/ex-dividend-rights.html`;return;}if(x==="股票交易制度"){window.location.href=`${import.meta.env.BASE_URL}knowledge/stock-trading.html`;return;}if(x==="股票怎麼交易"){window.location.href=`${import.meta.env.BASE_URL}knowledge/stock-trading.html`;return;}if(x==="ETF 折價與溢價"){window.location.href=`${import.meta.env.BASE_URL}knowledge/etf-premium-discount.html`;return;}if(x==="債券價格與殖利率"){window.location.href=`${import.meta.env.BASE_URL}knowledge/bond-price-yield.html`;return;}if(x==="金融衍生性商品"){window.location.href=`${import.meta.env.BASE_URL}knowledge/derivatives-basics.html`;return;}if(x==="共同基金"){window.location.href=`${import.meta.env.BASE_URL}knowledge/mutual-funds.html`;return;}shell(x,"GENERAL KNOWLEDGE",`<section class="placeholder-detail"><span class="placeholder-pill">待新增</span><p>此主題的金融知識圖卡內容待新增。</p></section>`,renderKnowledgeHub,"返回金融知識");}));
 document.querySelectorAll("[data-cert-knowledge]").forEach(b=>b.addEventListener("click",()=>renderCertificateKnowledge(b.dataset.certKnowledge)));
}
function renderCertificateKnowledge(certId){
 const cert=CERTIFICATES.find(c=>c.id===certId); if(!cert)return renderKnowledgeHub();
 const subjects=CERT_SUBJECTS[certId]||[];
 const studyNoteLink=certId==="futures"?`<a class="catalog-card" href="${import.meta.env.BASE_URL}knowledge/futures-exam-keypoints.html"><span class="catalog-number">EXAM NOTES</span><b>期貨商業務員｜歷屆考點整理</b><span class="ready-pill">已完成</span><span class="catalog-card-hint">依 115 年第 2、3 次試題整理 →</span></a>`:certId==="investment_trust"?`<a class="catalog-card" href="${import.meta.env.BASE_URL}knowledge/investment-trust-exam-keypoints.html"><span class="catalog-number">EXAM NOTES</span><b>投信投顧乙科｜歷屆考點整理</b><span class="ready-pill">已完成</span><span class="catalog-card-hint">依 115 年第 2、3 次試題整理 →</span></a>`:"";
 const subjectCards=subjects.map((sub,i)=>{const concepts=certId==="high_level"?conceptIndex.concepts.filter(x=>x.subject_id===sub.id):[];return `<button class="catalog-card" data-subject="${sub.id}"><span class="catalog-number">SUBJECT · 0${i+1}</span><b>${sub.name}</b><span class="${concepts.length?"ready-pill":"placeholder-pill"}">${concepts.length?`${concepts.length} 個考點`:"內容待整理"}</span><span class="catalog-card-hint">查看考點 →</span></button>`;}).join("");
 shell(cert.name,"CERTIFICATE KNOWLEDGE",`<button class="text-button tree-back" id="back-certificate-list">← 返回證照分類</button><p class="page-intro">選擇科目，查看該科目的考點分支與詳細圖卡。</p>${studyNoteLink?`<div class="catalog-grid">${studyNoteLink}</div>`:""}<div class="catalog-grid">${subjectCards}</div>`,renderKnowledgeHub,"返回金融知識");
 document.querySelector("#back-certificate-list").addEventListener("click",renderKnowledgeHub);
 document.querySelectorAll("[data-subject]").forEach(b=>b.addEventListener("click",()=>renderSubjectKnowledge(certId,b.dataset.subject)));
}
function renderSubjectKnowledge(certId,subjectId){
 const cert=CERTIFICATES.find(c=>c.id===certId), sub=(CERT_SUBJECTS[certId]||[]).find(x=>x.id===subjectId);if(!cert||!sub)return renderCertificateKnowledge(certId);
 const concepts=certId==="high_level"?conceptIndex.concepts.filter(x=>x.subject_id===subjectId):[];
 const cards=concepts.map((item,i)=>`<button class="catalog-card" data-concept="${item.concept_id}"><span class="catalog-number">TOPIC · ${String(i+1).padStart(2,"0")}</span><b>${escapeHTML(item.title)}</b><span class="placeholder-pill">觀念圖卡</span></button>`).join("");
 shell(sub.name,"SUBJECT TOPICS",`<button class="text-button tree-back" id="back-subjects">← 返回${cert.short}科目</button><p class="page-intro">以下依題庫考點索引整理；分類目前為 AI 建議，尚待人工覆核。</p>${concepts.length?`<div class="catalog-grid">${cards}</div>`:`<section class="placeholder-detail"><span class="placeholder-pill">考點待整理</span><p>此科目的考點分支與詳細圖卡尚未建立，後續會依官方考試範圍補上。</p></section>`}`,()=>renderCertificateKnowledge(certId),`返回${cert.short}科目`);
 document.querySelector("#back-subjects").addEventListener("click",()=>renderCertificateKnowledge(certId));
 document.querySelectorAll("[data-concept]").forEach(b=>b.addEventListener("click",()=>renderConceptCard(certId,subjectId,b.dataset.concept)));
}
function renderConceptCard(certId,subjectId,conceptId){
 const item=conceptIndex.concepts.find(x=>x.concept_id===conceptId),knowledge=conceptKnowledge.concepts.find(x=>x.concept_id===conceptId);if(!item)return renderSubjectKnowledge(certId,subjectId);
 const points=(knowledge?.key_points||[]).map(x=>`<li>${escapeHTML(x)}</li>`).join("");
 shell(item.title,"CONCEPT CARD",`<button class="text-button tree-back" id="back-topics">← 返回考點列表</button><article class="concept-detail-card"><span class="ready-pill">高業｜${SUBJECT_LABELS[subjectId]||subjectId}</span><h2>${escapeHTML(item.title)}</h2>${points?`<ul>${points}</ul>`:`<p>此考點的詳細內容待整理。</p>`}${knowledge?.formula?`<div class="concept-formula"><b>公式：</b>${escapeHTML(knowledge.formula)}</div>`:""}${knowledge?.example?`<div class="concept-example"><b>例：</b>${escapeHTML(knowledge.example)}</div>`:""}${knowledge?.common_confusions?.length?`<div class="concept-confusion"><b>易混淆：</b>${escapeHTML(knowledge.common_confusions.join("；"))}</div>`:""}<p class="concept-disclaimer">此內容為 AI 輔助整理草稿，尚待人工覆核，請以考試適用教材與最新法規為準。</p></article>`);
 document.querySelector("#back-topics").addEventListener("click",()=>renderSubjectKnowledge(certId,subjectId));
}
const CERTIFICATE_GUIDES = {
 high_level: {
  purpose:"證券商高級業務員資格測驗，是進入證券商相關業務工作的重要專業資格途徑之一。取得測驗合格資格不代表所有職務都可直接任用，實際仍須符合各職務登記、學經歷與法規要求。",
  goal:"建立證券交易法規、投資學與財務分析的專業基礎，理解證券市場制度、投資商品、風險與財務資訊。",
  audience:"已具備報考資格，且有意投入證券商、證券交易、投資服務、研究支援或相關金融工作的考生。",
  careers:"可作為證券商部分業務人員資格準備的一環；實際職務範圍與任用條件，仍依證券商業務人員管理規定及雇主職務需求確認。",
  eligibility:"符合下列資格之一：教育部認可之國內外大學系所以上畢業；高等考試或相當高等考試以上特種考試及格；取得證券商業務員資格；取得投信投顧業務員資格；或取得證券交易相關法規與實務乙科測驗合格成績。報名時請以證基會最新簡章及系統審核為準。",
  subjects:["證券交易相關法規與實務","證券投資與財務分析－投資學","證券投資與財務分析－財務分析"],
  note:"共同科目「金融市場常識與職業道德」另有測驗及效期規定，請依報考當年度簡章確認是否須加考或檢附有效成績。",
  sources:[["證基會測驗中心－高業考試資訊","https://examweb.sfi.org.tw/"],["證券商負責人與業務人員管理規則第 5 條","https://twse-regulation.twse.com.tw/TW/law/DOC01.aspx?FLCODE=FL007030&FLNO=5"],["證券暨期貨市場相關測驗法規－應試科目","https://twse-regulation.twse.com.tw/TW/law/DAT0201.aspx?FLCODE=FL007542"]]
 },
 junior_securities:{
  purpose:"證券商業務員（普業）是證券商從業人員常見的入門資格測驗，協助建立證券市場、商品、交易制度與相關法規基礎。",
  goal:"理解證券交易制度、投資商品、基本財務概念及從業規範。",
  audience:"有意進入證券商、證券營業、客戶服務或金融商品相關工作的入門者。",
  careers:"可作為證券商部分業務人員資格準備；實際職務仍須符合主管機關登記及雇主要求。",
  eligibility:"通常須具教育行政主管機關認可之高中（職）以上學歷，或符合簡章所列同等資格。報名文件與資格以證基會當次簡章為準。",
  subjects:["證券交易相關法規與實務","證券投資與財務分析（投資學及財務分析概論）"],
  note:"共同科目金融市場常識與職業道德，依從業登錄規定另行確認是否須具備有效合格成績。普業與高業的科目架構及及格標準不同，請勿混用。",
  sources:[["證基會測驗中心－證券商業務員","https://examweb.sfi.org.tw/"],["證基會報名與測驗說明","https://www.sfi.org.tw/Testing"]]
 },
 investment_trust:{
  purpose:"投信投顧業務員資格測驗，著重證券投資信託及顧問相關法規、投資與財務分析知識，是基金銷售、投資顧問相關業務的重要專業資格之一。",
  goal:"建立基金及投資顧問業務規範、證券投資、財務分析與投資人保護觀念。",
  audience:"有意從事投信投顧、基金銷售、投資服務或相關金融業務的人員。",
  careers:"可作為投信投顧相關業務資格的一環；可執行的業務範圍仍依相關法令、登錄規定及公司授權辦理。",
  eligibility:"證基會設有三科、二科及一科等不同應試路徑；部分路徑要求先具備高業、金融市場常識與職業道德有效成績，或投信投顧法規乙科等資格。請依自身已取得證照選擇正確類別。",
  subjects:["投信投顧相關法規（含自律規範）","證券投資與財務分析","證券交易相關法規與實務（依應試路徑適用）"],
  note:"投信投顧測驗有不同科別組合，不是所有考生都要重考三科。證基會列有一科、二科、三科及乙科路徑，報名前先確認先備資格。",
  sources:[["證基會測驗中心－投信投顧業務員","https://examweb.sfi.org.tw/"],["證基會測驗報名系統","https://examweb.sfi.org.tw/regEXAM/index.aspx"]]
 },
 trust:{
  purpose:"信託業業務人員專業測驗，確認從業人員具備信託法規與實務的基本專業知識。",
  goal:"理解信託關係、信託財產管理、受託人義務、信託商品及相關法令。",
  audience:"有意進入銀行信託部門、財富管理、信託商品服務或金融機構相關業務的人員。",
  careers:"可作為信託業務人員具備信託專門學識的資格途徑之一；實際登錄及業務範圍依信託業相關規範辦理。",
  eligibility:"具教育行政主管機關認可之高中（職）以上學歷，或符合金研院簡章列示的同等資格。信託法規乙科是另一種特定測驗路徑，報考條件不同。",
  subjects:["信託法規","信託實務"],
  note:"一般信託業務專業測驗與「信託法規乙科」不可混為一談。金研院公告的一般測驗合格標準為兩科總分達140分，且任一科不得低於60分；仍以當次簡章為準。",
  sources:[["金研院－信託業業務人員測驗","https://www.tabf.org.tw/LicenseExamList.aspx?ExamCode=041"],["金研院－報考資格 FAQ","https://www.tabf.org.tw/Service/FAQ.aspx?FaqTypeID=8&WebID=3"]]
 },
 futures:{
  purpose:"期貨商業務員資格測驗，著重期貨市場制度、期貨交易法規、交易原理與風險管理。",
  goal:"理解期貨與選擇權等衍生性商品、保證金制度、結算交割及交易風險。",
  audience:"有意進入期貨商、期貨交易服務、衍生性商品業務或相關金融機構的人員。",
  careers:"可作為期貨商業務人員資格準備；實際從事業務仍須依相關法令完成登錄及符合公司要求。",
  eligibility:"通常須具教育行政主管機關認可之高中（職）以上學歷，或符合證基會當次簡章所列同等資格。請以證基會最新簡章及報名系統審核為準。",
  subjects:["期貨交易法規","期貨交易理論與實務"],
  note:"準備時可特別掌握期貨契約、保證金、結算、避險與選擇權基本觀念。共同科目金融市場常識與職業道德是否須另具有效成績，依從業登錄規定確認。",
  sources:[["證基會測驗中心－期貨商業務員","https://examweb.sfi.org.tw/"],["證基會測驗報名系統","https://examweb.sfi.org.tw/regEXAM/index.aspx"]]
 },
 bank_internal:{
  purpose:"銀行內部控制與內部稽核測驗，檢視銀行內控內稽法規、制度及各項金融業務查核知識。",
  goal:"理解內部控制、內部稽核、法令遵循、作業風險及銀行各項業務查核。",
  audience:"有意進入銀行營運、法遵、風險管理、稽核或分行管理職務的人員。",
  careers:"銀行具有業務或交易核准權限之各級主管，依相關辦法須於就任前取得合格證書；對其他職務亦可作為銀行內控知識的證明。",
  eligibility:"金研院公告不限報考資格。",
  subjects:["銀行內部控制與內部稽核法規","銀行內部控制與內部稽核"],
  note:"一般金融類與消費金融類範圍相同，但消費金融類試題中消費金融命題比例較高。金研院公告每科均須達70分才合格；共同科目金融市場常識與職業道德另依從業規定確認。",
  sources:[["金研院－銀行內控與內稽測驗","https://www.tabf.org.tw/LicenseExamList.aspx?ExamCode=051&TestMode=22"],["金研院－電腦應試簡章","https://www.tabf.org.tw/LicenseDocDownload.aspx?Path=ct%2F64061_20260415.pdf"]]
 },
 life_insurance:{
  purpose:"人身保險業務員資格測驗，是從事人身保險招攬業務前需取得的業務員資格之一。",
  goal:"建立人身保險商品、保險法規、保險實務及招攬倫理的基本能力。",
  audience:"有意從事壽險、年金、健康險、傷害險等人身保險招攬服務的人員。",
  careers:"可作為人身保險業務員登錄資格；取得測驗合格後仍須由所屬公司依規定辦理登錄，才能執行相關招攬業務。",
  eligibility:"應成年，具高中（職）以上學歷或同等學力，並符合身分證明文件要求；通常由所屬保險公司或相關報名單位安排基本教育訓練及報名。依壽險公會最新簡章辦理。",
  subjects:["保險法規","保險實務","共同科目：金融市場常識與職業道德（依規定辦理）"],
  note:"壽險公會公告專業科目兩科合計須達140分，且任一科不得低於60分；共同科目達70分合格，成績可保留五年。個人報名與電腦應試方式請看公會最新公告。",
  sources:[["壽險公會－人身保險業務員資格測驗","https://www.lia-roc.org.tw/list_article?article_content=167"],["保險業務員管理規則","https://law.lia-roc.org.tw/Law/Article?lawno=5&lsid=FL006761"]]
 },
 property_insurance:{
  purpose:"財產保險業務員資格測驗，著重財產保險商品、承保範圍、理賠及相關法規實務。",
  goal:"理解火災、汽車、責任、工程及其他財產保險的基本保障、除外責任與承保理賠流程。",
  audience:"有意從事產險公司、保險代理人或經紀人通路之財產保險招攬服務人員。",
  careers:"可作為財產保險業務員資格取得及後續登錄的基礎；實際招攬仍須依規定由所屬公司辦理登錄。",
  eligibility:"依保險業務員管理規則，應成年並具高中（職）以上學歷或同等學力，並依產險公會及報名單位最新測驗規定完成報名與必要訓練。",
  subjects:["財產保險相關法規","財產保險實務","共同科目：金融市場常識與職業道德（依規定辦理）"],
  note:"產險業務員的測驗場次、報名單位、題型與合格標準依產險公會當期公告為準；本頁先提供證照定位與主要學習範圍，細節待官方簡章逐項核對。",
  sources:[["中華民國產物保險商業同業公會","https://www.nlia.org.tw/"],["保險業務員管理規則","https://law.lia-roc.org.tw/Law/Article?lawno=5&lsid=FL006761"]]
 },
 ethics:{
  purpose:"金融市場常識與職業道德測驗，是多項金融從業資格的共同科目，用來確認從業人員理解金融市場基本運作與職業倫理。",
  goal:"建立金融體系、證券期貨、銀行、信託、保險等市場常識，以及誠信、保密、利益衝突與法令遵循觀念。",
  audience:"準備證券、期貨、投信投顧、信託、保險及特定銀行從業資格測驗或登錄的人員。",
  careers:"本測驗通常不是單獨對應某一職務的專業證照，而是多項金融從業資格的共同科目；是否須持有有效成績依各業別登錄規定確認。",
  eligibility:"依金研院及證基會公告辦理。報名前請確認欲取得的金融從業資格是否要求本測驗，以及成績是否仍在有效期間。",
  subjects:["金融市場常識","金融市場從業人員職業道德"],
  note:"金研院公告合格標準為70分，證書有效期限及展延規定請依官方最新公告。題庫包含金融科技、普惠金融、金融詐騙與 ESG 等內容。",
  sources:[["金研院－金融市場常識與職業道德","https://www.tabf.org.tw/LicenseExamList.aspx?ExamCode=121"],["證基會測驗中心","https://examweb.sfi.org.tw/"]]
 }
};
function renderCertificateHub(){
 shell("金融證照介紹","CERTIFICATE GUIDE",`<p class="page-intro">認識常見金融證照的考取目的、適合對象與職涯用途。已完成的介紹會標示內容，尚未整理的項目會持續補上。</p><div class="catalog-grid certificate-grid">${CERTIFICATES.map((c,i)=>`<button class="catalog-card" data-c="${c.id}"><span class="catalog-number">0${i+1}</span><b>${c.name}</b><span class="${CERTIFICATE_GUIDES[c.id]?"ready-pill":"placeholder-pill"}">${CERTIFICATE_GUIDES[c.id]?"介紹已整理":"介紹待新增"}</span></button>`).join("")}</div>`);
 document.querySelectorAll("[data-c]").forEach(b=>b.addEventListener("click",()=>renderCertificateGuide(b.dataset.c)));
}
function renderCertificateGuide(certId){
 const c=CERTIFICATES.find(x=>x.id===certId), g=CERTIFICATE_GUIDES[certId];
 if(!c)return renderCertificateHub();
 if(!g){shell(c.name,"CERTIFICATE GUIDE",`<section class="placeholder-detail"><span class="placeholder-pill">介紹待新增</span><p>這張證照的用途、考試範圍與報考方式正在整理，確認官方資料後再上架。</p></section>`,renderCertificateHub,"返回證照總覽");return;}
 const fields=[["證照用途",g.purpose],["考取目的",g.goal],["適合對象",g.audience],["職涯應用",g.careers],["報考資格與方式",g.eligibility]];
 shell(c.name,"CERTIFICATE GUIDE",`<section class="placeholder-detail"><span class="ready-pill">已整理｜官方資料核對</span><div class="detail-fields">${fields.map(([title,body])=>`<div><b>${title}</b><span>${escapeHTML(body)}</span></div>`).join("")}</div><section class="catalog-section"><div class="catalog-heading"><h2>應試科目</h2><p>依現行測驗規範整理，實際以最新簡章為準。</p></div><div class="detail-fields">${g.subjects.map((x,i)=>`<div><b>0${i+1}</b><span>${escapeHTML(x)}</span></div>`).join("")}</div><p class="certificate-note">${escapeHTML(g.note)}</p></section><section class="catalog-section"><div class="catalog-heading"><h2>官方參考資料</h2><p>報名前請再次確認最新公告。</p></div><ul>${g.sources.map(([label,url])=>`<li><a href="${url}" target="_blank" rel="noopener noreferrer">${escapeHTML(label)} ↗</a></li>`).join("")}</ul></section><p class="concept-disclaimer">資料整理日期：2026-12-21。此頁為考照資訊整理，不取代主管機關及測驗單位公告；資格、科目、效期及報名方式如有更新，請以官方最新版本為準。</p></section>`,renderCertificateHub,"返回證照總覽");
}
function renderQuizCertificateHub(){shell("選擇刷題證照","CERTIFICATE PRACTICE",`<p class="page-intro">先選擇要準備的證照。目前高業、期貨商業務員及投信投顧業務員已有官方歷屆題庫；投信投顧的一般測驗與乙科分開練習。</p><div class="catalog-grid certificate-grid">${CERTIFICATES.map((c,i)=>`<button class="catalog-card" data-q="${c.id}"><span class="catalog-number">0${i+1}</span><b>${c.name}</b><span class="placeholder-pill">${c.ready?"已有題庫":"題庫待新增"}</span></button>`).join("")}</div>`);document.querySelectorAll("[data-q]").forEach(b=>b.addEventListener("click",()=>{const c=CERTIFICATES.find(x=>x.id===b.dataset.q);if(c.id==="high_level")renderPracticeSetup();else if(c.id==="futures")renderFuturesPracticeSetup();else if(c.id==="investment_trust")renderInvestmentTrustPracticeSetup();else shell(c.name+"｜題庫","COMING SOON",`<p class="placeholder-pill">題庫待新增</p>`,renderQuizCertificateHub,"返回證照列表")}));}
function renderFuturesPracticeSetup(){shell("期貨商業務員題庫練習","FUTURES PRACTICE",`<section class="panel"><div class="section-heading"><div><span class="eyebrow">FUTURES BROKER</span><h2>期貨商業務員</h2></div></div><form id="setup-form" class="setup-grid"><input type="hidden" name="certificate_id" value="futures"/><label>題庫來源<select name="source"><option value="official">官方歷屆試題</option><option value="original">FINANCE ISLAND 原創練習題</option><option value="all">全部題目</option></select></label><label>選擇科目<select name="subject"><option value="all">全部科目</option><option value="law">期貨交易法規</option><option value="practice">期貨交易理論與實務</option></select></label><label>選擇考期<select name="period"><option value="all">全部考期</option><option value="115-02">115 年第 2 次</option><option value="115-03">115 年第 3 次</option></select></label><label>練習題數<select name="count">${[10,20,50,100].map(n=>`<option value="${n}" ${n===10?"selected":""}>${n} 題</option>`).join("")}</select></label><label class="check-label"><input type="checkbox" name="random" checked/> 隨機排列題目</label><label class="check-label"><input type="checkbox" name="repeat"/> 允許重複出題</label><button class="primary-button" type="submit">開始練習 →</button></form><p class="hint">官方歷屆題庫：115 年第 2、3 次，共 200 題，答案依證基會公布之解答建檔。原創練習題會獨立標示，不與歷屆題混淆。</p></section>`,renderQuizCertificateHub,"返回證照列表");document.querySelector("#setup-form").addEventListener("submit",startQuiz);}
function renderInvestmentTrustPracticeSetup(){shell("投信投顧業務員題庫練習","INVESTMENT TRUST PRACTICE",`<section class="panel"><div class="section-heading"><div><span class="eyebrow">INVESTMENT TRUST & ADVISORY</span><h2>投信投顧業務員</h2></div></div><form id="setup-form" class="setup-grid"><input type="hidden" name="certificate_id" value="investment_trust"/><label>考試類別<select name="exam_type"><option value="general">一般投信投顧業務員（一科／二科／三科）</option><option value="乙科">投信投顧相關法規乙科</option></select></label><label>選擇科目<select name="subject"><option value="all">全部科目</option><option value="it_law">投信投顧相關法規</option><option value="it_investment">證券投資與財務分析</option><option value="it_securities_law">證券交易相關法規與實務</option><option value="it_law_乙">投信投顧相關法規乙科</option></select></label><label>選擇考期<select name="period"><option value="all">全部考期</option><option value="115-02">115 年第 2 次</option><option value="115-03">115 年第 3 次</option></select></label><label>練習題數<select name="count">${[10,20,30,40,50,100,150,200].map(n=>`<option value="${n}" ${n===10?"selected":""}>${n} 題</option>`).join("")}</select></label><label class="check-label"><input type="checkbox" name="random" checked/> 隨機排列題目</label><label class="check-label"><input type="checkbox" name="repeat"/> 允許重複出題</label><button class="primary-button" type="submit">開始練習 →</button></form><p class="hint">目前已匯入 115 年第 3 次一般測驗三科 150 題，以及 115 年第 2、3 次乙科各 50 題。一般測驗與乙科分開篩選，答案依官方解答建檔。</p></section>`,renderQuizCertificateHub,"返回證照列表");document.querySelector("#setup-form").addEventListener("submit",startQuiz);}
function renderPracticeSetup(){shell("高業題庫練習","HIGH LEVEL PRACTICE",`<section class="panel"><div class="section-heading"><div><span class="eyebrow">HIGH LEVEL AGENT</span><h2>證券商高級業務員</h2></div></div><form id="setup-form" class="setup-grid"><label>選擇科目<select name="subject">${SUBJECTS.map(s=>`<option value="${s.id}">${s.label}</option>`).join("")}</select></label><label>選擇考期<select name="period">${PERIODS.map(p=>`<option value="${p.id}">${p.label}</option>`).join("")}</select></label><label>練習題數<select name="count">${[10,20,30,40,50].map(n=>`<option value="${n}">${n} 題</option>`).join("")}</select></label><label class="check-label"><input type="checkbox" name="random" checked/> 隨機排列題目</label><label class="check-label"><input type="checkbox" name="repeat"/> 允許重複出題</label><button class="primary-button" type="submit">開始練習 →</button></form><p class="hint">目前題庫含 115 年第 2、3 次試題，題目分類仍待人工覆核。</p></section>`,renderQuizCertificateHub,"返回證照列表");document.querySelector("#setup-form").addEventListener("submit",startQuiz);}
function renderCertificateIsland(){const p=readProgress(),owned=p.owned_certificates;const certCards=CERTIFICATES.map(c=>{const o=owned.find(x=>x.id===c.id);return `<article class="island-cert-card"><div><span class="placeholder-pill">${o?"已收藏":"尚未取得"}</span><h3>${c.name}</h3><p>取得後可領取一次積分。</p></div><label>獎勵積分<input type="number" min="0" step="1" placeholder="設定積分" value="${o?.points_awarded??""}" data-points="${c.id}"></label><button class="primary-button" data-claim="${c.id}" ${o?"disabled":""}>${o?"已領取":"取得證照並領取"}</button></article>`}).join("");const rewards=p.rewards.map(r=>`<article class="reward-row"><div><b>${escapeHTML(r.name)}</b><p>${r.cost} 點｜${r.redeemed?"已兌換":"尚未兌換"}</p></div><button class="secondary-button" data-redeem="${r.id}" ${r.redeemed||p.points<r.cost?"disabled":""}>兌換</button></article>`).join("");shell("我的證照島","MY CERTIFICATE ISLAND",`<section class="points-banner"><div><span>MY POINTS</span><strong>${p.points}</strong><small>目前可用積分</small></div><span class="points-star">✦</span></section><section class="catalog-section"><div class="catalog-heading"><h2>我的證照收藏</h2><p>自行設定每張證照的積分，取得後領取一次。</p></div><div class="island-cert-grid">${certCards}</div></section><section class="catalog-section"><div class="catalog-heading"><h2>獎勵兌換區</h2><p>新增自己想要的獎品，設定所需積分。</p></div><form id="reward-form" class="reward-form"><label>獎品名稱<input name="name" required placeholder="例如：一杯飲料／一個小禮物"></label><label>兌換積分<input name="cost" type="number" min="1" required placeholder="設定所需積分"></label><button class="primary-button">新增獎品</button></form><div class="reward-list">${rewards||"<p class='empty-state'>尚未設定獎品。</p>"}</div></section>`);document.querySelectorAll("[data-claim]").forEach(b=>b.addEventListener("click",()=>{const id=b.dataset.claim,input=document.querySelector(`[data-points="${id}"]`),n=Number(input.value);if(input.value===""||!Number.isInteger(n)||n<0){alert("請先設定證照積分。");return;}const c=CERTIFICATES.find(x=>x.id===id),d=readProgress();if(d.owned_certificates.some(x=>x.id===id))return;d.owned_certificates.push({id,name:c.name,points_awarded:n,acquired_at:new Date().toISOString()});d.points+=n;d.point_transactions.unshift({type:"certificate",label:c.name,points:n,date:new Date().toISOString()});saveProgress(d);renderCertificateIsland();}));document.querySelector("#reward-form").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.currentTarget),name=String(f.get("name")).trim(),cost=Number(f.get("cost"));if(!name||!Number.isInteger(cost)||cost<1)return;const d=readProgress();d.rewards.unshift({id:"reward-"+Date.now(),name,cost,redeemed:false});saveProgress(d);renderCertificateIsland();});document.querySelectorAll("[data-redeem]").forEach(b=>b.addEventListener("click",()=>{const d=readProgress(),r=d.rewards.find(x=>x.id===b.dataset.redeem);if(!r||r.redeemed||d.points<r.cost)return;d.points-=r.cost;r.redeemed=true;r.redeemed_at=new Date().toISOString();d.point_transactions.unshift({type:"redeem",label:r.name,points:-r.cost,date:new Date().toISOString()});saveProgress(d);renderCertificateIsland();}));}
function exportProgress(){const data=JSON.stringify({app:"FINANCE ISLAND",version:1,exported_at:new Date().toISOString(),progress:readProgress()},null,2),blob=new Blob([data],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="finance-island-backup-"+new Date().toISOString().slice(0,10)+".json";a.click();URL.revokeObjectURL(url);}
function importProgress(e){const file=e.target.files?.[0];if(!file)return;const r=new FileReader();r.onload=()=>{try{const raw=JSON.parse(r.result),d=raw.progress||raw;if(!d.wrong||!Array.isArray(d.history))throw Error();if(!confirm("匯入會取代此瀏覽器目前的個人紀錄，確定繼續嗎？"))return;saveProgress({...readProgress(),...d,card_records:d.card_records||[],owned_certificates:d.owned_certificates||[],rewards:d.rewards||[],points:Number(d.points)||0,point_transactions:d.point_transactions||[]});alert("備份已還原。");renderPersonalRecords();}catch{alert("檔案格式錯誤，請選擇 FINANCE ISLAND 匯出的 JSON。");}};r.readAsText(file);e.target.value="";}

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
      <section class="record-secondary"><h2>測驗歷史</h2><p>最近完成的測驗：${progress.history.length} 次</p><button class="text-button" id="view-history">查看學習紀錄 →</button></section><section class="backup-panel"><div><h2>個人資料備份</h2><p>匯出錯題、測驗、圖卡、證照收藏、積分及獎品；換裝置時可匯入還原。</p></div><div class="backup-actions"><button class="primary-button" id="export-progress">匯出備份 JSON</button><label class="secondary-button import-label">匯入備份<input id="import-progress" type="file" accept=".json,application/json" hidden></label></div></section>
    </main>`;
  document.querySelector("#home").addEventListener("click", renderHome);
  document.querySelector("#retry-wrong").addEventListener("click", startWrongRetry);
  document.querySelector("#view-wrong").addEventListener("click", renderWrong);
  document.querySelector("#view-cards").addEventListener("click", renderCardRecords);
  document.querySelector("#view-history").addEventListener("click", renderHistory);
  document.querySelector("#export-progress").addEventListener("click", exportProgress);
  document.querySelector("#import-progress").addEventListener("change", importProgress);
}

function startWrongRetry() {
  const progress = readProgress();
  const pool = Object.keys(progress.wrong).map(id => questions.find(q => q.question_id === id) || futuresQuestions.find(q => q.question_id === id) || futures115Law.find(q => q.question_id === id) || futures115Practice.find(q => q.question_id === id) || investmentTrustQuestions.find(q => q.question_id === id) || investmentTrust11502乙科.find(q => q.question_id === id)).filter(Boolean);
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
    const q = questions.find(item => item.question_id === answer.question_id) || investmentTrustQuestions.find(item => item.question_id === answer.question_id) || futures115Law.find(item => item.question_id === answer.question_id) || futures115Practice.find(item => item.question_id === answer.question_id);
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
  const mapped = [...grouped.values()];
  if (mapped.length) return mapped;
  return answers.filter(item => !item.is_correct).map(answer => {
    const q = questions.find(item => item.question_id === answer.question_id) || investmentTrustQuestions.find(item => item.question_id === answer.question_id) || futures115Law.find(item => item.question_id === answer.question_id) || futures115Practice.find(item => item.question_id === answer.question_id);
    return {
      concept_id: `unmapped-${answer.question_id}`,
      title: q?.chapter_id ? `待整理考點｜${q.chapter_id}` : "待整理考點",
      subject_id: q?.subject_id || "",
      question_ids: [answer.question_id],
      knowledge: { key_points: [q?.question_text || "本題觀念尚待整理。", q?.correct_answer ? `正確答案：${q.correct_answer}` : "正確答案待確認。"] }
    };
  });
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
  let concepts = Array.isArray(card.concepts) ? card.concepts : [];
  // Repair older saved sessions that stored an empty concept list before fallback cards existed.
  if (!concepts.length && Array.isArray(card.wrong_question_ids)) {
    concepts = card.wrong_question_ids.map(id => {
      const q = questions.find(item => item.question_id === id) || investmentTrustQuestions.find(item => item.question_id === id) || investmentTrust11502乙科.find(item => item.question_id === id) || futures115Law.find(item => item.question_id === id) || futures115Practice.find(item => item.question_id === id);
      return { concept_id: `unmapped-${id}`, title: q?.chapter_id ? `待整理考點｜${q.chapter_id}` : "待整理考點", subject_id: q?.subject_id || "", question_ids: [id], knowledge: { key_points: [q?.question_text || "本題觀念尚待整理。", q?.correct_answer ? `正確答案：${q.correct_answer}` : "正確答案待確認。"] } };
    });
  }
  renderConceptItems(concepts, card.wrong_count, page, () => renderCardRecords(), "已保存的錯題觀念圖卡");
}

function renderConceptItems(items, wrongCount, page, backAction, heading) {
  page = Number.isFinite(page) ? Math.max(0, Math.floor(page)) : 0;
  if (!items.length) {
    app.innerHTML = `<header class="topbar"><button class="back-link" id="back">← 返回</button><span class="brand">FINANCE <b>ISLAND</b></span></header><main class="review-page"><section class="concept-cover"><h1>這次沒有錯題！</h1><p>本次測驗沒有需要補強的錯題觀念。</p></section></main>`;
    document.querySelector("#back").addEventListener("click", backAction);
    return;
  }
  const pageCount = Math.min(3, Math.max(1, Math.ceil(items.length / 8)));
  const pageSize = Math.max(1, Math.ceil(items.length / pageCount));
  const requestedPage = Number.isFinite(Number(page)) ? Number(page) : 0;
  const safePage = Math.max(0, Math.min(requestedPage, pageCount - 1));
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
  const rows = ids.map(id => ({ q: questions.find(q => q.question_id === id) || futuresQuestions.find(q => q.question_id === id) || futures115Law.find(q => q.question_id === id) || futures115Practice.find(q => q.question_id === id) || investmentTrustQuestions.find(q => q.question_id === id) || investmentTrust11502乙科.find(q => q.question_id === id), record: progress.wrong[id] })).filter(x => x.q);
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
