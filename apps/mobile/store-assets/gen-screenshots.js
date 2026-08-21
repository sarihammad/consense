// Renders App Store screenshot mockups from the mobile app's real design
// tokens (colors/fonts/spacing lifted from MainApp.tsx et al.) rather than
// live-capturing the app, since there's no simulator/browser automation
// available to drive the real UI into these exact states.
//
// Usage: cd apps/mobile/store-assets && npm install puppeteer --no-save
//        node gen-screenshots.js
// Puppeteer isn't a project dependency on purpose (~200MB Chromium download,
// only ever needed to regenerate these) — install it here on demand.
const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer");

const OUT_DIR = path.join(__dirname, "screenshots");
const FONT_DIR = path.join(
  __dirname,
  "../../../node_modules/@expo-google-fonts/lato"
);
const lato = {
  regular: fs
    .readFileSync(path.join(FONT_DIR, "400Regular/Lato_400Regular.ttf"))
    .toString("base64"),
  bold: fs
    .readFileSync(path.join(FONT_DIR, "700Bold/Lato_700Bold.ttf"))
    .toString("base64"),
  black: fs
    .readFileSync(path.join(FONT_DIR, "900Black/Lato_900Black.ttf"))
    .toString("base64"),
};

const MODEL = {
  gpt: { name: "GPT-5.1", color: "#10a37f" },
  claude: { name: "Claude Opus 4.8", color: "#d97757" },
  gemini: { name: "Gemini 3 Pro", color: "#4285f4" },
  deepseek: { name: "DeepSeek V4 Pro", color: "#7c6cf6" },
};

const QUESTION = "Should I take the startup job or stay at my stable company?";

function shell(bodyHtml) {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  @font-face { font-family: "Lato"; font-weight: 400; src: url(data:font/ttf;base64,${lato.regular}) format("truetype"); }
  @font-face { font-family: "Lato"; font-weight: 700; src: url(data:font/ttf;base64,${lato.bold}) format("truetype"); }
  @font-face { font-family: "Lato"; font-weight: 900; src: url(data:font/ttf;base64,${lato.black}) format("truetype"); }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 440px; height: 956px; background: #0b0d12; overflow: hidden; }
  body { font-family: "Lato", sans-serif; color: #e7e9ee; display:flex; flex-direction:column; }
  .statusbar { display:flex; align-items:center; justify-content:space-between; padding: 18px 26px 0; font-size: 15px; font-weight: 700; color: #fff; }
  .statusbar .icons { display:flex; align-items:center; gap: 6px; font-size: 13px; color:#fff; }
  .content { flex:1; overflow:hidden; }
  .scroll { padding: 18px; padding-top: 14px; }
  .header { display:flex; align-items:center; gap: 10px; margin-bottom: 20px; }
  .brand { color:#e7e9ee; font-size:17px; font-weight:700; }
  .creditsPill { margin-left:auto; color:#c7bfff; font-size:12px; border:1px solid #1e222c; border-radius:999px; padding:3px 10px; }
  .tagline { color:#e7e9ee; font-size:26px; font-weight:700; margin-bottom:8px; line-height:32px; }
  .tagline b { color:#8b7dff; font-weight:700; }
  .subtagline { color:#94a3b8; font-size:14px; line-height:20px; margin-bottom:18px; }
  .card { background:rgba(18,21,29,0.7); border:1px solid #1e222c; border-radius:18px; padding:16px; margin-bottom:12px; }
  .placeholder { color:#475569; font-size:17px; margin-bottom:14px; }
  .modeRow { display:flex; flex-wrap:wrap; gap:8px; margin-top:14px; margin-bottom:14px; }
  .modeChip { border:1px solid #1e222c; border-radius:999px; padding:7px 12px; font-size:12px; color:#94a3b8; }
  .modeChip.active { border-color:rgba(109,94,252,0.6); background:rgba(109,94,252,0.15); color:#c7bfff; }
  .btn { background:#6d5efc; border-radius:12px; padding:13px; text-align:center; color:#fff; font-weight:700; font-size:15px; box-shadow: 0 0 24px rgba(109,94,252,0.45); }
  .qLabel { color:#475569; font-size:11px; font-weight:700; letter-spacing:1px; margin-bottom:4px; }
  .qText { color:#e2e8f0; font-size:18px; font-weight:700; margin-bottom:6px; }
  .sectionLabel { color:#94a3b8; font-size:13px; font-weight:700; margin-bottom:10px; }
  .panelRow { display:flex; align-items:center; gap:10px; padding:5px 0; }
  .dot { width:10px; height:10px; border-radius:5px; }
  .modelName { font-size:14px; font-weight:700; }
  .panelState { color:#64748b; font-size:12px; margin-left:auto; }
  .synth { margin-top:12px; font-size:13px; border-top:1px solid #1e222c; padding-top:12px; color:#8b7dff; }
  .recLabel { color:#8b7dff; font-size:11px; font-weight:700; letter-spacing:2px; margin-bottom:8px; }
  .rec { color:#f8fafc; font-size:20px; font-weight:700; line-height:27px; }
  .meterHeader { display:flex; justify-content:space-between; align-items:flex-end; margin-top:18px; }
  .meterLabel { color:#64748b; font-size:11px; font-weight:700; letter-spacing:1px; }
  .meterValue { color:#e7e9ee; font-size:26px; font-weight:700; }
  .meterTrack { height:10px; background:rgba(0,0,0,0.4); border-radius:999px; margin-top:6px; overflow:hidden; }
  .meterFill { height:10px; background:linear-gradient(90deg,#22c55e,#34d399); border-radius:999px; }
  .aligned { color:#94a3b8; font-size:12px; margin-top:10px; }
  .bullet { color:#cbd5e1; font-size:14px; line-height:21px; margin-bottom:6px; display:flex; gap:6px; }
  .bullet .dash { color:#475569; }
  .summaryText { color:#94a3b8; font-size:13px; line-height:19px; margin-bottom:8px; }
  .answerRow { display:flex; gap:10px; padding:10px 0; align-items:flex-start; }
  .answerRow .dot { margin-top:5px; flex-shrink:0; }
  .answerText { color:#94a3b8; font-size:13px; margin-top:3px; line-height:19px; }
  .row { display:flex; align-items:center; gap:12px; background:rgba(18,21,29,0.7); border:1px solid #1e222c; border-radius:14px; padding:14px; margin-bottom:10px; }
  .rowQ { color:#e2e8f0; font-size:15px; font-weight:700; line-height:20px; }
  .rowMeta { color:#64748b; font-size:12px; margin-top:4px; }
  .rowConf { color:#c7bfff; font-size:18px; font-weight:700; margin-left:auto; }
  .title { color:#e7e9ee; font-size:18px; font-weight:700; }
  .pageHeader { display:flex; align-items:center; justify-content:space-between; padding-bottom:14px; border-bottom:1px solid #1e222c; margin-bottom: 4px; }
  .bottomBar { display:flex; border-top:1px solid #1e222c; background:#0b0d12; padding: 10px 0 28px; }
  .bottomBar .tab { flex:1; display:flex; flex-direction:column; align-items:center; gap:8px; }
  .bottomBar .tabLabel { color:#64748b; font-size:13px; font-weight:700; }
  .bottomBar .tab.active .tabLabel { color:#e7e9ee; }
  .bottomBar .indicator { height:2px; width:20px; border-radius:999px; background:transparent; }
  .bottomBar .tab.active .indicator { background:#6d5efc; }
</style>
</head>
<body>
  <div class="statusbar">
    <span>9:41</span>
    <span class="icons">📶&nbsp;&nbsp;🔋</span>
  </div>
  ${bodyHtml}
</body>
</html>`;
}

function bottomBar(active, showAccount = true) {
  const tabs = ["Ask", "History", ...(showAccount ? ["Account"] : [])];
  return `
  <div class="bottomBar">
    ${tabs
      .map(
        (t) => `
      <div class="tab${t === active ? " active" : ""}">
        <div class="tabLabel">${t}</div>
        <div class="indicator"></div>
      </div>`
      )
      .join("")}
  </div>`;
}

function questionEcho(mode) {
  return `
  <div style="margin-bottom:12px;">
    <div class="qLabel">QUESTION · ${mode}</div>
    <div class="qText">${QUESTION}</div>
  </div>`;
}

// ---------- Screen 1: Home / input ----------
const s1 = shell(`
  <div class="content">
    <div class="scroll">
      <div class="header">
        <div class="brand">Consense</div>
        <div class="creditsPill">10 free</div>
      </div>
      <div class="tagline">Big decisions deserve <b>more than one opinion.</b></div>
      <div class="subtagline">Multiple frontier AI models reason independently. Consense compares their reasoning and gives you one clear recommendation.</div>
      <div class="card">
        <div style="color:#e7e9ee; font-size:17px; line-height:24px; margin-bottom:14px;">${QUESTION}</div>
        <div class="modeRow">
          <div class="modeChip active">Consensus</div>
        </div>
        <div class="btn">Ask Consense</div>
      </div>
    </div>
  </div>
  ${bottomBar("Ask")}
`);

// ---------- Screen 2: Convening the panel ----------
const s2 = shell(`
  <div class="content">
    <div class="scroll">
      <div class="header">
        <div class="brand">Consense</div>
        <div class="creditsPill">9 left</div>
      </div>
      ${questionEcho("CONSENSUS")}
      <div class="card">
        <div class="sectionLabel">Convening the panel</div>
        <div class="panelRow"><div class="dot" style="background:${MODEL.gpt.color}"></div><div class="modelName" style="color:${MODEL.gpt.color}">${MODEL.gpt.name}</div><div class="panelState">done</div></div>
        <div class="panelRow"><div class="dot" style="background:#fbbf24"></div><div class="modelName" style="color:${MODEL.claude.color}">${MODEL.claude.name}</div><div class="panelState">reasoning…</div></div>
        <div class="panelRow"><div class="dot" style="background:${MODEL.gemini.color}"></div><div class="modelName" style="color:${MODEL.gemini.color}">${MODEL.gemini.name}</div><div class="panelState">done</div></div>
        <div class="panelRow"><div class="dot" style="background:#475569"></div><div class="modelName" style="color:${MODEL.deepseek.color}">${MODEL.deepseek.name}</div><div class="panelState">waiting</div></div>
        <div class="synth">Synthesis pending…</div>
      </div>
    </div>
  </div>
  ${bottomBar("Ask")}
`);

// ---------- Screen 3: Completed verdict ----------
function verdictCard({ confidence, aligned, majority }) {
  return `
    <div class="card">
      <div class="recLabel">RECOMMENDATION</div>
      <div class="rec">Take the startup role — with conditions.</div>
      <div class="meterHeader">
        <div class="meterLabel">VERDICT CONFIDENCE</div>
        <div class="meterValue">${confidence}%</div>
      </div>
      <div class="meterTrack"><div class="meterFill" style="width:${confidence}%"></div></div>
      <div class="aligned">Models aligned · ${aligned}%</div>
    </div>`;
}

const s3 = shell(`
  <div class="content">
    <div class="scroll">
      <div class="header">
        <div class="brand">Consense</div>
        <div class="creditsPill">9 left</div>
      </div>
      ${questionEcho("CONSENSUS")}
      ${verdictCard({ confidence: 82, aligned: 75 })}
      <div class="card">
        <div class="sectionLabel" style="color:#38bdf8;">◐ What would change this answer</div>
        <div class="bullet"><span class="dash">•</span><span>Less than 12 months of runway, or materially worse equity terms.</span></div>
      </div>
    </div>
  </div>
  ${bottomBar("Ask")}
`);

// ---------- Screen 4: Where they split ----------
const s4 = shell(`
  <div class="content">
    <div class="scroll">
      <div class="header">
        <div class="brand">Consense</div>
        <div class="creditsPill">9 left</div>
      </div>
      ${questionEcho("CONSENSUS")}
      <div class="card">
        <div class="sectionLabel" style="color:#fbbf24;">⚠ Where they split</div>
        <div class="summaryText">Claude weighs runway risk more heavily; GPT and Gemini place greater weight on career upside.</div>
        <div class="bullet"><span style="color:${MODEL.claude.color}; font-weight:700;">Claude:</span><span>Without visibility into burn rate, the downside risk is larger than it looks.</span></div>
        <div class="bullet"><span style="color:${MODEL.gpt.color}; font-weight:700;">GPT:</span><span>The equity and scope upside outweighs the risk with a year of runway saved.</span></div>
      </div>
      <div class="card">
        <div class="sectionLabel" style="color:#38bdf8;">◐ What would change this answer</div>
        <div class="bullet"><span class="dash">•</span><span>Less than 12 months of personal runway, or materially worse equity terms.</span></div>
        <div class="bullet"><span class="dash">•</span><span>The startup's most recent funding round and burn rate.</span></div>
      </div>
      <div class="card">
        <div class="sectionLabel" style="color:#f43f5e;">⚑ Risks to watch</div>
        <div class="bullet"><span class="dash">•</span><span>Startup runway</span></div>
        <div class="bullet"><span class="dash">•</span><span>Vesting terms</span></div>
        <div class="bullet"><span class="dash">•</span><span>Opportunity cost of leaving stable comp</span></div>
      </div>
    </div>
  </div>
  ${bottomBar("Ask")}
`);

// ---------- Screen 5: Debate result ----------
const s5 = shell(`
  <div class="content">
    <div class="scroll">
      <div class="header">
        <div class="brand">Consense</div>
        <div class="creditsPill">Pro · ∞ left</div>
      </div>
      ${questionEcho("DEBATE")}
      ${verdictCard({ confidence: 88, aligned: 88 })}
      <div class="card">
        <div class="sectionLabel" style="color:#fbbf24;">⚠ Where they split</div>
        <div class="summaryText">After reading each other's reasoning, Claude raised its confidence once GPT and Gemini's career-upside case addressed the runway concern directly — the disagreement narrowed, it didn't disappear.</div>
      </div>
    </div>
  </div>
  ${bottomBar("Ask")}
`);

// ---------- Screen 6: History ----------
const HISTORY = [
  { q: "Should I take the startup job or stay at my stable company?", mode: "Consensus", date: "Aug 18", conf: 82 },
  { q: "Postgres or DynamoDB for this workload?", mode: "Debate", date: "Aug 15", conf: 76 },
  { q: "Should we hire this candidate, or keep looking?", mode: "Judge", date: "Aug 12", conf: 91 },
  { q: "Move to Toronto or Vancouver?", mode: "Consensus", date: "Aug 9", conf: 68 },
  { q: "Should we rewrite our backend in Rust or stay on Node?", mode: "Advisory Board", date: "Aug 5", conf: 79 },
];
const s6 = shell(`
  <div class="content">
    <div style="padding-top:56px;">
      <div class="pageHeader" style="padding-left:18px; padding-right:18px;">
        <div class="title">History</div>
      </div>
      <div style="padding:18px;">
        ${HISTORY.map(h => `
          <div class="row">
            <div style="flex:1;">
              <div class="rowQ">${h.q}</div>
              <div class="rowMeta">${h.mode} · ${h.date}</div>
            </div>
            <div class="rowConf">${h.conf}%</div>
          </div>`).join("")}
      </div>
    </div>
  </div>
  ${bottomBar("History")}
`);

// ---------- Screen 7: Read every model ----------
const ANSWERS = [
  { m: MODEL.gpt, text: "Take it. The upside — equity, scope, and the chance to build something from the ground floor — outweighs the risk if you have at least a year of runway saved." },
  { m: MODEL.claude, text: "I'd stay, or negotiate a delayed start. Without visibility into burn rate, the downside risk is larger than the upside looks from here." },
  { m: MODEL.gemini, text: "Take the offer. Career growth compounds early — the experience and network from an early-stage role are hard to replicate later." },
  { m: MODEL.deepseek, text: "Take it, conditionally — confirm the vesting schedule and at least 12 months of runway before you sign." },
];
const s7 = shell(`
  <div class="content">
    <div class="scroll">
      <div class="header">
        <div class="brand">Consense</div>
        <div class="creditsPill">9 left</div>
      </div>
      ${questionEcho("CONSENSUS")}
      <div class="card">
        <div class="sectionLabel">Read every model</div>
        ${ANSWERS.map(a => `
          <div class="answerRow">
            <div class="dot" style="background:${a.m.color}"></div>
            <div style="flex:1;">
              <div class="modelName" style="color:${a.m.color}">${a.m.name}</div>
              <div class="answerText">${a.text}</div>
            </div>
          </div>`).join("")}
      </div>
    </div>
  </div>
  ${bottomBar("Ask")}
`);

const SCREENS = [
  ["1-home", s1],
  ["2-convening-panel", s2],
  ["3-verdict", s3],
  ["4-where-they-split", s4],
  ["5-debate-result", s5],
  ["6-history", s6],
  ["7-read-every-model", s7],
];

(async () => {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setViewport({ width: 440, height: 956, deviceScaleFactor: 3 });
  for (const [name, html] of SCREENS) {
    await page.setContent(html, { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(OUT_DIR, `${name}.png`) });
    console.log("rendered", name);
  }
  await browser.close();
})().catch(e => { console.error("FAILED", e); process.exit(1); });
