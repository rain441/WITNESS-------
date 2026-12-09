import { spawn } from "node:child_process";
import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import assert from "node:assert/strict";

const edgePath = process.env.EDGE_PATH || "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const browserLabel = /chrome/i.test(edgePath) ? "Chrome" : "Edge";
const baseUrl = process.env.TLW_BASE_URL || "http://127.0.0.1:4173";
const profile = await mkdtemp(path.join(os.tmpdir(), "tlw-phase09-browser-"));
const browser = spawn(edgePath, [
  "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
  "--disable-extensions", "--remote-debugging-port=0", "--remote-allow-origins=*",
  "--user-data-dir=" + profile, baseUrl
], { stdio: "ignore", windowsHide: true });
let socket;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function waitForDevTools() {
  const activePort = path.join(profile, "DevToolsActivePort");
  for (let attempt = 0; attempt < 100; attempt++) {
    try {
      const lines = (await readFile(activePort, "utf8")).trim().split(/\r?\n/);
      const targets = await fetch("http://127.0.0.1:" + lines[0] + "/json/list").then(response => response.json());
      const page = targets.find(target => target.type === "page");
      if (page) return { port:lines[0], websocket:page.webSocketDebuggerUrl };
    } catch {}
    if (browser.exitCode !== null) throw new Error("Edge exited before DevTools became ready. Check EDGE_PATH.");
    await wait(150);
  }
  throw new Error("Timed out waiting for Edge DevTools.");
}

const endpoint = await waitForDevTools();
socket = new WebSocket(endpoint.websocket);
await new Promise((resolve, reject) => { socket.addEventListener("open", resolve, { once:true }); socket.addEventListener("error", reject, { once:true }); });
let nextId = 0;
const pending = new Map();
socket.addEventListener("message", event => {
  const message = JSON.parse(event.data);
  if (!message.id || !pending.has(message.id)) return;
  const entry = pending.get(message.id);
  pending.delete(message.id);
  if (message.error) entry.reject(new Error(message.error.message));
  else entry.resolve(message.result);
});
function cdp(method, params = {}) {
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const result = await cdp("Runtime.evaluate", { expression, awaitPromise:true, returnByValue:true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text || "Browser script failed");
  return result.result && result.result.value;
}
async function click(selector) {
  const result = await evaluate("(()=>{const element=document.querySelector(" + JSON.stringify(selector) + ");if(!element)return 'MISSING';element.click();return 'OK'})()");
  assert.equal(result, "OK", "Expected element " + selector);
  await wait(120);
}
async function bodyText() { return evaluate("document.body.innerText"); }
async function assertText(fragment, message = fragment) { const body = await bodyText(); assert.ok(body.includes(fragment), message + "\nRendered page:\n" + body.slice(0, 1600)); }
const report = [];
let tutorialPracticePath = "";
try {
  await cdp("Page.enable");
  await cdp("Runtime.enable");
  await cdp("Emulation.setDeviceMetricsOverride", { width:1366, height:768, deviceScaleFactor:1, mobile:false });
  await wait(700);
  assert.equal(await evaluate("document.title"), "THE LAST WITNESS");
  await assertText("NEW INVESTIGATION");
  assert.equal(await evaluate("document.querySelector('button[disabled]')?.textContent.includes('CONTINUE')"), true);
  await cdp("Input.dispatchKeyEvent", { type:"keyDown", key:"Tab", code:"Tab", windowsVirtualKeyCode:9 });
  await cdp("Input.dispatchKeyEvent", { type:"keyUp", key:"Tab", code:"Tab", windowsVirtualKeyCode:9 });
  assert.equal(await evaluate("document.activeElement.classList.contains('skip-link')"), true);
  await cdp("Input.dispatchKeyEvent", { type:"keyDown", key:"Tab", code:"Tab", windowsVirtualKeyCode:9 });
  await cdp("Input.dispatchKeyEvent", { type:"keyUp", key:"Tab", code:"Tab", windowsVirtualKeyCode:9 });
  assert.equal(await evaluate("document.activeElement.dataset.action === 'new'"), true);
  await click("[data-action='screen'][data-screen='help']");
  await assertText("FIELD GUIDE");
  await assertText("A RECORD IS NOT A VERDICT");
  await assertText("Escape closes the current field note");
  await click("[data-action='screen'][data-screen='menu']");
  await click("[data-action='new']");
  assert.equal(await evaluate("document.activeElement.tagName === 'H1'"), true);
  await click("[data-action='screen'][data-screen='menu']");
  await click("[data-action='screen'][data-screen='case-files']");
  await assertText("OPEN RISKS");
  await click("[data-action='screen'][data-screen='menu']");
  await click("[data-action='screen'][data-screen='settings']");
  await assertText("Reduce motion");
  await click("[data-setting='reduceMotion']");
  assert.equal(await evaluate("document.body.classList.contains('reduce-motion')"), true);
  await click("[data-setting='reduceMotion']");
  await evaluate("(()=>{const e=document.querySelector(\"[data-setting='language']\");e.value='zh';e.dispatchEvent(new Event('change',{bubbles:true}));return true})()");
  await assertText("调查");
  await evaluate("(()=>{const e=document.querySelector(\"[data-setting='language']\");e.value='en';e.dispatchEvent(new Event('change',{bubbles:true}));return true})()");
  await assertText("INVESTIGATION");
  await click("[data-action='screen'][data-screen='menu']");
  await click("[data-action='screen'][data-screen='credits']");
  await assertText("Original interactive investigation prototype");
  await click("[data-action='screen'][data-screen='menu']");
  report.push("PASS — Menu destinations work; keyboard Tab reaches the skip link and New Investigation; focus moves to the new screen heading after navigation.");
  report.push("PASS — " + browserLabel + " launches the menu; Continue is disabled without a save.");

  await click("[data-action='new']");
  await assertText("EVERYONE HAS A SECRET");
  await assertText("START GUIDED INVESTIGATION");
  await click("[data-action='tutorial-start']");
  assert.equal(await evaluate("document.querySelector('.tutorial-intro')?.getAttribute('role')"), "region");
  await assertText("THE CASE FILE");
  await click("[data-action='tutorial-next']");
  await click("[data-action='tutorial-next']");
  await assertText("Your task in this interface is to review the available record");
  await click("[data-action='tutorial-begin']");
  await assertText("READ THE ROOM");
  assert.equal(await evaluate("Boolean(document.querySelector('.location-rail')?.getAttribute('aria-label'))"), true);
  assert.equal(await evaluate("document.querySelector('.location-rail.tutorial-target')?.getAttribute('aria-describedby')"), "tutorial-step-description");
  await click("[data-action='tutorial-next']");
  assert.equal(await evaluate("document.querySelector(\"[data-action='tutorial-next']\")?.disabled"), true, "Safe investigation tutorial must require the safe inspection action.");
  await click("[data-action='inspect'][data-id='case-board']");
  await assertText("No evidence record attached");
  await click("[data-action='tutorial-next']");
  assert.equal(await evaluate("!!document.querySelector('.tutorial-note')"), false);
  assert.notEqual(await evaluate("document.activeElement.tagName"), "BODY", "Completing the investigation tutorial must not drop focus to body.");
  assert.equal(await evaluate("JSON.parse(localStorage.getItem('tlw.save.v1')).state.discoveredEvidence.length"), 0, "The safe tutorial point must not discover case evidence.");
  report.push("PASS — First-run introduction, skip option availability, and non-blocking investigation tutorial work; safe police index does not discover evidence.");
  await assertText("CRIME SCENE INVESTIGATION");
  await assertText("ACT I — THE ARREST");
  await click("[data-action='screen'][data-screen='evidence']");
  await assertText("A RECORD IS NOT A VERDICT");
  await click("[data-action='tutorial-next']");
  await click("[data-action='tutorial-next']");
  await click("[data-action='tutorial-next']");
  await assertText("No evidence references discovered");
  assert.equal(await evaluate("!!document.querySelector(\"[data-action='select-evidence'][data-id='DIG-004']\")"), false);
  await click("[data-action='screen'][data-screen='investigation']");
  await click("[data-action='location'][data-id='lab']");
  await click("[data-action='inspect'][data-id='terminal']");
  report.push("PASS — New investigation, opening, location navigation, and hotspot discovery work.");

  await click("[data-action='screen'][data-screen='evidence']");
  await click("[data-action='select-evidence'][data-id='DIG-004']");
  await assertText("Original Terminal Time");
  await assertText("Not supplied");
  await assertText("UNVERIFIED");
  await click("[data-action='screen'][data-screen='timeline']");
  await assertText("DIG-004 / TIME SOURCE SEPARATION");
  await assertText("Original Terminal Time");
  await assertText("NOT PROVIDED");
  await assertText("Design Reference Time");
  await assertText("TL-17");
  await assertText("source precision and clock basis remain unverified");
  await assertText("TIME NEEDS A SOURCE");
  await click("[data-action='tutorial-next']");
  await click("[data-action='tutorial-next']");
  await click("[data-action='tutorial-next']");
  await click("[data-action='screen'][data-screen='evidence']");
  await click("[data-action='select-evidence'][data-id='DIG-004']");
  await click("[data-action='analyze'][data-id='DIG-004']");
  await click("[data-action='node-evidence'][data-id='DIG-004']");
  await assertText("DIG-004");
  await assertText("STATE THE LINK, NOT THE ANSWER");
  assert.equal(await evaluate("document.querySelectorAll('audio,video').length"), 0);
  const boardBeforePractice = await evaluate("JSON.stringify(JSON.parse(localStorage.getItem('tlw.save.v1')).state.board)");
  await click("[data-action='tutorial-next']");
  await assertText("TUTORIAL EXAMPLE — NOT CASE EVIDENCE");
  assert.equal(await evaluate("Array.from(document.querySelectorAll('.practice-record')).every(el => (el.getAttribute('aria-label') || '').includes('TUTORIAL EXAMPLE — NOT CASE EVIDENCE'))"), true);
  const tutorialShot = await cdp("Page.captureScreenshot", { format:"png", captureBeyondViewport:false });
  tutorialPracticePath = path.join(os.tmpdir(), "tlw-phase09a-deduction-tutorial.png");
  await writeFile(tutorialPracticePath, Buffer.from(tutorialShot.data, "base64"));
  await click("input[name='relation'][value='CORROBORATES']");
  await evaluate("(()=>{const e=document.querySelector(\"[data-form='tutorial-practice'] textarea[name='note']\");e.focus();e.value='Both fictional checklists record the window as closed at 09:00.';e.dispatchEvent(new Event('input',{bubbles:true}));return true})()");
  await cdp("Input.dispatchKeyEvent", { type:"keyDown", key:"Escape", code:"Escape", windowsVirtualKeyCode:27 });
  await cdp("Input.dispatchKeyEvent", { type:"keyUp", key:"Escape", code:"Escape", windowsVirtualKeyCode:27 });
  await wait(80);
  assert.equal(await evaluate("Boolean(document.querySelector('.tutorial-note'))"), true, "First Escape inside practice textarea must exit input without closing the guide.");
  assert.equal(await evaluate("document.activeElement.id"), "tutorial-heading");
  assert.equal(await evaluate("document.querySelector(\"[data-form='tutorial-practice'] textarea[name='note']\").value"), "Both fictional checklists record the window as closed at 09:00.");
  await click("form[data-form='tutorial-practice'] button");
  await assertText("Practice saved in this tutorial only");
  assert.equal(await evaluate("Boolean(document.querySelector('.toast')?.textContent.includes('Practice'))"), false, "Practice feedback must not emit a duplicate toast status region.");
  assert.equal(await evaluate("JSON.stringify(JSON.parse(localStorage.getItem('tlw.save.v1')).state.board)"), boardBeforePractice, "The practice relation must never enter the case deduction board.");
  assert.equal(await evaluate("JSON.parse(localStorage.getItem('tlw.save.v1')).state.discoveredEvidence.some(id=>id.startsWith('PRACTICE-'))"), false);
  await click("[data-action='tutorial-next']");
  await click("[data-action='tutorial-next']");
  assert.equal(await evaluate("!!document.querySelector('.tutorial-note')"), false);
  assert.notEqual(await evaluate("document.activeElement.tagName"), "BODY", "Completing the deduction tutorial must keep focus inside main content.");
  report.push("PASS — Unknown evidence stays hidden until discovery; discovered evidence is reviewable and DIG-004 stays unverified in archive/timeline.");
  report.push("PASS — Missing original audio/video does not block launch; no evidence media element is fabricated.");

  await click("[data-action='screen'][data-screen='interviews']");
  await assertText("ASK. COMPARE. RETURN TO THE RECORD.");
  await click("[data-action='tutorial-next']");
  await click("[data-action='tutorial-next']");
  await click("[data-action='tutorial-next']");
  await assertText("Noah Reed");
  await assertText("DIALOGUE REVIEW REQUIRED");
  await click("[data-action='ask'][data-character='noah'][data-topic='The time you left']");
  await assertText("AUTHORIAL DRAFT — NOT A TRANSCRIPT");
  await assertText("The displayed 22:06 time is not an authenticated source timestamp");
  await click("[data-action='mark-question'][data-character='noah'][data-topic='The time you left']");
  await assertText("OPEN QUESTIONS");
  assert.deepEqual(await evaluate("(()=>{const s=getComputedStyle(document.querySelector('.sr-only'));return {width:s.width,height:s.height}})()"), { width:"1px", height:"1px" });
  await evaluate("(()=>{const f=document.querySelector(\"form[data-form='resolve-question']\");if(!f)return false;f.querySelector('[name=evidenceId]').value='DIG-004';f.requestSubmit();return true})()");
  await wait(120);
  await assertText("UNDER REVIEW");
  await assertText("DIG-004");
  const vossAvailable = await evaluate("!!document.querySelector(\"[data-action='character'][data-id='voss']\")");
  assert.equal(vossAvailable, false, "Voss must not have a live interview control");
  await click("[data-action='conduct'][data-conduct='off-record-noah-contact']");
  await click("[data-action='conduct'][data-conduct='accept-off-record-account']");
  await click("[data-action='screen'][data-screen='case-files']");
  await evaluate("(()=>{const f=document.querySelector(\"form[data-form='conduct-handoff']\");f.querySelector('select').value='DIG-004';f.requestSubmit();return true})()");
  await wait(100);
  await evaluate("(()=>{const f=document.querySelector(\"form[data-form='conduct-conceal']\");f.querySelector('select').value='DIG-004';f.requestSubmit();return true})()");
  await wait(120);
  await assertText("Private handoffs: 1");
  await assertText("Concealed references: 1");
  await click("[data-action='screen'][data-screen='deduction']");
  await click("form[data-form='add-character'] button");
  await evaluate("(()=>{const f=document.querySelector(\"form[data-form='connect']\");if(!f)return false;const selects=f.querySelectorAll('select');selects[0].value=selects[0].options[0]?.value;selects[1].value=selects[1].options[1]?.value;selects[2].value='CONTRADICTS';f.querySelector('[name=note]').value='A player-authored comparison for smoke testing.';f.requestSubmit();return true})()");
  await wait(120);
  await assertText("CONTRADICTS");
  await assertText("SOURCE AUTHENTICATION PENDING");
  await assertText("CONNECTED");
  await click("[data-action='undo']");
  assert.equal(await evaluate("document.querySelectorAll('.connection-row').length"), 0);
  await assertText("ANALYZED");
  await click("[data-action='screen'][data-screen='evidence']");
  await click("[data-action='select-evidence'][data-id='DIG-004']");
  await click("[data-action='timeline-evidence'][data-id='DIG-004']");
  await assertText("Filtered by Evidence DIG-004");
  await click("[data-action='timeline-node'][data-id='TL-17']");
  await assertText("TL-17");
  await click("[data-action='view-evidence'][data-id='DIG-004']");
  await assertText("EVIDENCE ARCHIVE");
  report.push("PASS — Interviews exclude Voss; the board accepts a manual relation and undo restores the prior state.");
  report.push("PASS — Open questions can retain a discovered record for review; evidence and timeline references cross-link to the deduction board without changing source status.");

  await click("[data-action='screen'][data-screen='menu']");
  await click("[data-action='screen'][data-screen='settings']");
  if (!(await evaluate("document.querySelector(\"[data-setting='reduceMotion']\").checked"))) await click("[data-setting='reduceMotion']");
  assert.equal(await evaluate("document.body.classList.contains('reduce-motion')"), true);
  await click("[data-action='screen'][data-screen='deduction']");
  await click("[data-action='save']");
  await cdp("Page.reload", { ignoreCache:true });
  await wait(900);
  await assertText("DEDUCTION BOARD");
  assert.equal(await evaluate("document.body.classList.contains('reduce-motion')"), true, "Reduced-motion preference must be applied after restoring a save.");
  await click("[data-action='screen'][data-screen='verdict']");
  await assertText("EXPLAIN WHAT THE RECORD CAN CARRY");
  await click("[data-action='tutorial-next']");
  await click("[data-action='tutorial-next']");
  await click("[data-action='tutorial-next']");
  await assertText("ENDING CANDIDATE: THE LAST WITNESS");
  await assertText("THE SILENT WARD");
  await assertText("THE FINAL VERDICT");
  await assertText("THE LOST TRUTH");
  await assertText("THE LAST WITNESS");
  await assertText("Multiple evidence-control actions were recorded");
  assert.equal(await evaluate("!!document.querySelector('[data-action=select-ending]')"), false, "Ending candidates must not be selectable from a final-choice button.");
  await evaluate("(()=>{const f=document.querySelector(\"form[data-form='final-review']\");f.querySelector('[name=accusedCharacter]').value='noah';f.querySelector('[name=motiveNote]').value='Smoke-test draft only';f.querySelector('[name=procedureConcerns]').value='Source status remains unverified';const box=f.querySelector(\"input[name='supportEvidence'][value='DIG-004']\");if(box)box.checked=true;f.requestSubmit();return true})()");
  await wait(120);
  await assertText("Noah Reed");
  assert.equal(await evaluate("document.querySelector(\"input[name='supportEvidence'][value='DIG-004']\")?.checked"), true);
  await click("[data-action='save']");
  await cdp("Page.reload", { ignoreCache:true });
  await wait(900);
  await assertText("Saved proposed person");
  await assertText("Noah Reed");
  await assertText("ENDING CANDIDATE: THE LAST WITNESS");
  await assertText("The time you left");
  await click("[data-action='screen'][data-screen='help']");
  await assertText("FIELD GUIDE");
  await click("[data-action='guide-replay'][data-id='timeline']");
  await assertText("TIME NEEDS A SOURCE");
  await cdp("Input.dispatchKeyEvent", { type:"keyDown", key:"Escape", code:"Escape", windowsVirtualKeyCode:27 });
  await cdp("Input.dispatchKeyEvent", { type:"keyUp", key:"Escape", code:"Escape", windowsVirtualKeyCode:27 });
  await wait(120);
  await assertText("FIELD GUIDE");
  assert.deepEqual(await evaluate("({action:document.activeElement.dataset.action,id:document.activeElement.dataset.id})"), { action:"guide-replay", id:"timeline" });
  await click("[data-action='guide-replay'][data-id='evidence-archive']");
  await click("[data-action='tutorial-next']");
  await click("[data-action='tutorial-next']");
  await click("[data-action='tutorial-next']");
  await assertText("FIELD GUIDE");
  assert.deepEqual(await evaluate("({action:document.activeElement.dataset.action,id:document.activeElement.dataset.id})"), { action:"guide-replay", id:"evidence-archive" });
  await click("[data-action='screen'][data-screen='verdict']");
  await assertText("ENDING CANDIDATE: THE LAST WITNESS");
  await click("[data-action='play-ending']");
  await assertText("ENDING ROUTE PREVIEW");
  await assertText("The investigation record and the unrecorded contact shape the route preview");
  await wait(1000);
  const endingMotion = await evaluate("({scroll:getComputedStyle(document.documentElement).scrollBehavior,anim:getComputedStyle(document.querySelector('.ending-copy')).animationDuration})");
  assert.equal(endingMotion.scroll, "auto");
  assert.ok(parseFloat(endingMotion.anim) <= 0.01, "Reduced motion must shorten animations: " + JSON.stringify(endingMotion));
  const endingShot = await cdp("Page.captureScreenshot", { format:"png", captureBeyondViewport:false });
  const endingPath = path.join(os.tmpdir(), "tlw-phase09-ending-preview.png");
  await writeFile(endingPath, Buffer.from(endingShot.data, "base64"));
  await click("[data-action='ending-review']");
  await assertText("ENDING CANDIDATE: THE LAST WITNESS");
  report.push("PASS — Save survives reload; Help replay Escape/completion restores trigger focus; reduced motion applies to scroll and animations.");

  const contrastIssues = await evaluate(`(() => {
    const parse = str => {
      const m = str.match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([\\d.]+))?\\)/);
      return m ? [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])] : [0, 0, 0, 0];
    };
    const blend = (fg, bg) => {
      const a = fg[3];
      return [fg[0]*a + bg[0]*(1-a), fg[1]*a + bg[1]*(1-a), fg[2]*a + bg[2]*(1-a), 1];
    };
    const lum = ([r, g, b]) => {
      const ch = v => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
      return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
    };
    const ratio = (a, b) => { const la = lum(a), lb = lum(b); return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05); };
    const effectiveBg = el => {
      const layers = [];
      let cur = el;
      while (cur && cur.nodeType === 1) {
        const bg = parse(getComputedStyle(cur).backgroundColor);
        if (bg[3] > 0) layers.push(bg);
        cur = cur.parentElement;
      }
      return layers.reduceRight((acc, layer) => blend(layer, acc), [11, 14, 18, 1]);
    };
    const selectors = [".button:not(:disabled)", ".button-primary:not(:disabled)", ".text-button", ".status-label.pending", ".status-label.blue", ".status-label.neutral", ".callout p", "main p"];
    const issues = [];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (!el) continue;
      const fg = parse(getComputedStyle(el).color);
      const bg = effectiveBg(el);
      const c = ratio(blend(fg, bg), bg);
      if (c < 4.5) issues.push({ sel, contrast: Number(c.toFixed(2)) });
    }
    return issues;
  })()`);
  assert.deepEqual(contrastIssues, [], "Contrast ratio below 4.5:1: " + JSON.stringify(contrastIssues));
  report.push("PASS — Computed foreground/background contrast >= 4.5:1 across core buttons, labels, callouts, and body text.");

  await click("[data-action='screen'][data-screen='menu']");
  await click("[data-action='screen'][data-screen='settings']");
  await click("[data-setting='reduceMotion']");
  await cdp("Emulation.setEmulatedMedia", { features:[{ name:"prefers-reduced-motion", value:"reduce" }] });
  await wait(80);
  const osReduced = await evaluate("({scroll:getComputedStyle(document.documentElement).scrollBehavior,trans:getComputedStyle(document.querySelector('.button')).transitionDuration})");
  assert.equal(osReduced.scroll, "auto");
  assert.ok(parseFloat(osReduced.trans) <= 0.01, "OS prefers-reduced-motion must disable transitions.");
  await cdp("Emulation.setEmulatedMedia", { features:[] });
  await click("[data-setting='reduceMotion']");
  report.push("PASS — OS-level prefers-reduced-motion media feature disables scroll behavior and transitions.");

  await evaluate("(()=>{const e=document.querySelector(\"[data-setting='language']\");e.value='zh';e.dispatchEvent(new Event('change',{bubbles:true}));return true})()");
  await click("[data-action='screen'][data-screen='help']");
  await click("[data-action='guide-replay'][data-id='deduction-board']");
  await click("[data-action='tutorial-next']");
  await assertText("完成下方独立教学练习");
  const sizes = [[1920,1080],[1600,900],[1366,768],[768,1024],[390,844],[320,720],[960,540],[683,384],[640,360]];
  let zoomShotPath = "";
  let narrowZhShotPath = "";
  for (const [width,height] of sizes) {
    await cdp("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor:1, mobile:width < 600 });
    await wait(80);
    const metrics = await evaluate(`(() => {
      const note = document.querySelector('.tutorial-note');
      const actions = Array.from(document.querySelectorAll('.tutorial-actions button'));
      const minBtnH = Math.min(...actions.map(b => b.getBoundingClientRect().height));
      return { width:innerWidth, scroll:document.documentElement.scrollWidth, noteInFlow:note ? getComputedStyle(note).position === 'relative' : false, minBtnH };
    })()`);
    assert.ok(metrics.scroll <= metrics.width + 1, "Horizontal overflow at viewport " + width + "px: " + JSON.stringify(metrics));
    assert.equal(metrics.noteInFlow, true);
    assert.ok(metrics.minBtnH >= 44, "Tutorial action button height < 44px at " + width + "px: " + metrics.minBtnH);
    if (width === 320) {
      const s = await cdp("Page.captureScreenshot", { format:"png", captureBeyondViewport:false });
      narrowZhShotPath = path.join(os.tmpdir(), "tlw-phase09a-320-zh-tutorial.png");
      await writeFile(narrowZhShotPath, Buffer.from(s.data, "base64"));
    }
    if (width === 640) {
      const s = await cdp("Page.captureScreenshot", { format:"png", captureBeyondViewport:false });
      zoomShotPath = path.join(os.tmpdir(), "tlw-phase09a-zoom200-deduction.png");
      await writeFile(zoomShotPath, Buffer.from(s.data, "base64"));
    }
    report.push("PASS — No horizontal overflow and 44px touch targets with Chinese tutorial text at " + width + "×" + height + ".");
  }
  await cdp("Emulation.setDeviceMetricsOverride", { width:1366, height:768, deviceScaleFactor:1, mobile:false });
  await click("[data-action='tutorial-close']");
  await click("[data-action='screen'][data-screen='menu']");
  await click("[data-action='screen'][data-screen='settings']");
  await evaluate("(()=>{const e=document.querySelector(\"[data-setting='language']\");e.value='en';e.dispatchEvent(new Event('change',{bubbles:true}));return true})()");

  await click("[data-action='screen'][data-screen='investigation']");
  await cdp("Emulation.setDeviceMetricsOverride", { width:390, height:844, deviceScaleFactor:1, mobile:true });
  const mobileShot = await cdp("Page.captureScreenshot", { format:"png", captureBeyondViewport:false });
  const mobilePath = path.join(os.tmpdir(), "tlw-phase09-investigation-390.png");
  await writeFile(mobilePath, Buffer.from(mobileShot.data, "base64"));
  await cdp("Emulation.setDeviceMetricsOverride", { width:1366, height:768, deviceScaleFactor:1, mobile:false });
  const shot = await cdp("Page.captureScreenshot", { format:"png", captureBeyondViewport:false });
  const screenshotPath = path.join(os.tmpdir(), "tlw-phase09-investigation-1366.png");
  await writeFile(screenshotPath, Buffer.from(shot.data, "base64"));
  await click("[data-action='screen'][data-screen='verdict']");
  await click("[data-action='play-ending']");
  await click("[data-action='replay']");
  await assertText("EVERYONE HAS A SECRET");
  assert.equal(await evaluate("document.body.classList.contains('reduce-motion')"), true, "Replay must preserve the reduced-motion preference.");
  await click("[data-action='begin']");
  await click("[data-action='screen'][data-screen='evidence']");
  await assertText("No evidence references discovered");
  report.push("PASS — Ending preview follows the evaluator candidate; replay resets case progress while preserving an accessible opening flow.");
  await click("[data-action='screen'][data-screen='investigation']");
  await click("[data-action='location'][data-id='clinic']");
  await click("[data-action='inspect'][data-id='assessment']");
  await click("[data-action='screen'][data-screen='case-files']");
  await click("[data-action='conduct'][data-conduct='request-assessment']");
  await click("[data-action='conduct'][data-conduct='assessment-primary']");
  await click("[data-action='screen'][data-screen='verdict']");
  await assertText("ENDING CANDIDATE: THE SILENT WARD");
  await click("[data-action='play-ending']");
  await assertText("THE SILENT WARD");
  await assertText("does not determine guilt, innocence");
  report.push("PASS — Silent Ward preview requires the recorded assessment route and states that evaluation does not determine guilt or automatic hospitalization.");
  await click("[data-action='ending-review']");
  await click("[data-action='screen'][data-screen='menu']");
  await click("[data-action='screen'][data-screen='settings']");
  const caseBeforeTutorialReset = await evaluate("JSON.stringify((({discoveredEvidence,board,conduct,endingReview})=>({discoveredEvidence,board,conduct,endingReview}))(JSON.parse(localStorage.getItem('tlw.save.v1')).state))");
  await click("[data-action='tutorial-reset']");
  await assertText("Reset tutorial progress only?");
  await click("[data-action='tutorial-reset-confirm']");
  const caseAfterTutorialReset = await evaluate("JSON.stringify((({discoveredEvidence,board,conduct,endingReview})=>({discoveredEvidence,board,conduct,endingReview}))(JSON.parse(localStorage.getItem('tlw.save.v1')).state))");
  assert.equal(caseAfterTutorialReset, caseBeforeTutorialReset, "Resetting tutorials must preserve investigation state.");
  await click("[data-action='screen'][data-screen='menu']");
  await click("[data-action='new']");
  await click("[data-action='tutorial-skip-all']");
  await assertText("CRIME SCENE INVESTIGATION");
  assert.equal(await evaluate("!!document.querySelector('.tutorial-note')"), false, "Global tutorial skip must not block investigation.");
  assert.equal(await evaluate("JSON.parse(localStorage.getItem('tlw.save.v1')).state.tutorial.globalStatus"), "SKIPPED");
  report.push("PASS — Help reopens guides; Escape closes a replay and returns to Help. Tutorial reset preserves case state; global skip starts a normal investigation.");
  console.log(report.join("\n"));
  console.log("SCREENSHOTS " + screenshotPath + " | " + mobilePath + " | " + endingPath + " | " + tutorialPracticePath + " | " + narrowZhShotPath + " | " + zoomShotPath);
} finally {
  if (socket) socket.close();
  browser.kill();
}
