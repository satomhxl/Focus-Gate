const DEFAULT_SITES = [];
const list = document.querySelector("#sites");
const error = document.querySelector("#error");
const questionList = document.querySelector("#questions");
const questionError = document.querySelector("#question-error");
const DEFAULT_QUESTIONS = [{ prompt: "7 + 8 = ?", answer: "15" }];

function normalize(raw) {
  const value = raw.trim().toLowerCase().replace(/^https?:\/\//, "").split("/")[0];
  if (!value || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(value)) return null;
  return value;
}

async function sites() {
  const saved = await chrome.storage.sync.get({ blockedSites: DEFAULT_SITES });
  return saved.blockedSites;
}

async function render() {
  const values = await sites();
  list.replaceChildren(...values.map((site) => {
    const item = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = site;
    const remove = document.createElement("button");
    remove.textContent = "移除";
    remove.className = "secondary";
    remove.onclick = async () => {
      await chrome.storage.sync.set({ blockedSites: (await sites()).filter((value) => value !== site) });
      render();
    };
    item.append(label, remove);
    return item;
  }));
}

async function questions() {
  const saved = await chrome.storage.sync.get({ gateQuestions: DEFAULT_QUESTIONS });
  return saved.gateQuestions;
}

async function renderQuestions() {
  const values = await questions();
  questionList.replaceChildren(...values.map((item, index) => {
    const row = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = `问题：${item.prompt}　答案：${item.answer}`;
    const controls = document.createElement("div");
    const up = document.createElement("button");
    up.textContent = "上移";
    up.className = "secondary";
    up.disabled = index === 0;
    up.onclick = async () => {
      const next = await questions();
      [next[index - 1], next[index]] = [next[index], next[index - 1]];
      await chrome.storage.sync.set({ gateQuestions: next });
      renderQuestions();
    };
    const down = document.createElement("button");
    down.textContent = "下移";
    down.className = "secondary";
    down.disabled = index === values.length - 1;
    down.onclick = async () => {
      const next = await questions();
      [next[index], next[index + 1]] = [next[index + 1], next[index]];
      await chrome.storage.sync.set({ gateQuestions: next });
      renderQuestions();
    };
    const remove = document.createElement("button");
    remove.textContent = "移除";
    remove.className = "secondary";
    remove.onclick = async () => {
      const next = await questions();
      if (next.length === 1) { questionError.textContent = "至少保留一个问题。"; return; }
      await chrome.storage.sync.set({ gateQuestions: next.filter((_, position) => position !== index) });
      questionError.textContent = "";
      renderQuestions();
    };
    controls.append(up, down, remove);
    row.append(text, controls);
    return row;
  }));
}

document.querySelector("#site-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const input = document.querySelector("#site");
  const site = normalize(input.value);
  if (!site) { error.textContent = "请输入有效域名，例如 reddit.com。"; return; }
  const values = await sites();
  if (!values.includes(site)) await chrome.storage.sync.set({ blockedSites: [...values, site] });
  error.textContent = "";
  input.value = "";
  render();
});

document.querySelector("#question-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const prompt = document.querySelector("#question-prompt");
  const answer = document.querySelector("#question-answer");
  const item = { prompt: prompt.value.trim(), answer: answer.value.trim() };
  if (!item.prompt || !item.answer) { questionError.textContent = "请填写问题和答案。"; return; }
  await chrome.storage.sync.set({ gateQuestions: [...await questions(), item] });
  prompt.value = "";
  answer.value = "";
  questionError.textContent = "";
  renderQuestions();
});

render();
renderQuestions();
