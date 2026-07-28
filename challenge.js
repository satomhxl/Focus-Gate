const params = new URLSearchParams(location.search);
const target = params.get("target");
const destination = document.querySelector("#destination");
const feedback = document.querySelector("#feedback");
const input = document.querySelector("#answer");
const progress = document.querySelector("#progress");
const question = document.querySelector("#question");
const submit = document.querySelector("#submit");
const DEFAULT_QUESTIONS = [{ prompt: "7 + 8 = ?", answer: "15" }];
let questions = [];
let current = 0;

if (!target) {
  destination.textContent = "未找到要继续访问的网址。";
  document.querySelector("form").hidden = true;
} else {
  try { destination.textContent = `准备访问：${new URL(target).hostname}`; } catch { destination.textContent = "网址无效"; }
}

function normalAnswer(value) {
  return value.trim().replace(/\s+/g, " ").toLocaleLowerCase();
}

function showQuestion() {
  const item = questions[current];
  progress.textContent = `第 ${current + 1} 题，共 ${questions.length} 题`;
  question.textContent = item.prompt;
  submit.textContent = current === questions.length - 1 ? "完成并继续访问" : "下一题";
  input.value = "";
  input.focus();
}

async function initialise() {
  const stored = await chrome.storage.sync.get({ gateQuestions: DEFAULT_QUESTIONS });
  questions = stored.gateQuestions.filter((item) => item?.prompt?.trim() && item?.answer?.trim());
  if (!questions.length) questions = DEFAULT_QUESTIONS;
  showQuestion();
}

document.querySelector("#answer-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (normalAnswer(input.value) !== normalAnswer(questions[current].answer)) {
    feedback.textContent = "回答错误，已返回主页。";
    document.querySelector("form").hidden = true;
    setTimeout(() => location.replace(chrome.runtime.getURL("home.html")), 700);
    return;
  }
  current += 1;
  if (current < questions.length) {
    feedback.textContent = "回答正确。";
    showQuestion();
    return;
  }
  feedback.textContent = "回答正确，正在打开…";
  const result = await chrome.runtime.sendMessage({ type: "unlock", target });
  if (!result?.ok) feedback.textContent = "无法打开网站，请重试。";
});

initialise();
