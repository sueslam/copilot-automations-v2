(() => {
  "use strict";
  const D = window.AUTOMATIONS;
  const $ = (selector, root = document) => root.querySelector(selector);
  const view = $("#view"), side = $("#side"), main = $("#main");
  const storageKey = "copilot-automations-demo-v2";
  const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (seconds) => `${Math.floor(Math.max(0, seconds) / 60)}:${String(Math.floor(Math.max(0, seconds) % 60)).padStart(2, "0")}`;
  const starts = D.steps.map((_, i) => D.steps.slice(0, i).reduce((sum, step) => sum + step.seconds, 0));
  const range = (i) => `${fmt(starts[i])}-${fmt(starts[i] + D.steps[i].seconds)}`;
  const paths = {
    automation: '<path d="M5 4h14v5H5zM5 15h14v5H5zM8 9v6m8-6v6"/><path d="m10 5 4 2-4 1"/>',
    trigger: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    prompt: '<path d="M4 4h16v13H9l-5 4zM8 8h8M8 12h5"/>',
    tools: '<path d="m14 7 3 3 4-4a6 6 0 0 1-8 8l-7 7-3-3 7-7a6 6 0 0 1 8-8z"/>',
    session: '<path d="M3 5h18v14H3zM7 9l3 3-3 3m6 0h4"/>',
    review: '<path d="M7 3h10v3h3v15H4V6h3zM8 13l3 3 5-6"/>',
    arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
    shield: '<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6zM8 12l3 3 5-6"/>',
    book: '<path d="M12 6v15M3 4c4 0 7 0 9 2 2-2 5-2 9-2v15c-4 0-7 0-9 2-2-2-5-2-9-2z"/>',
    question: '<circle cx="12" cy="12" r="9"/><path d="M9 8a3 3 0 0 1 6 1c0 2-3 2-3 5m0 3h.01"/>',
    check: '<path d="m5 12 4 4L20 5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
    say: '<path d="M4 5h16v12H9l-5 4zM8 9h8m-8 4h5"/>',
    play: '<path d="m7 4 14 8-14 8z"/>',
    link: '<path d="M14 3h7v7m0-7L10 14M10 5H3v16h16v-7"/>'
  };
  const ic = (name) => `<svg aria-hidden="true" viewBox="0 0 24 24">${paths[name] || paths.info}</svg>`;
  const src = (id, label = "GitHub Docs") => {
    const s = D.sources.find((source) => source.id === id);
    return `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${ic("link")}</a>`;
  };
  const notice = (title, body, type = "") => `<div class="notice ${type}">${ic(type === "good" ? "check" : "info")}<div><b>${title}</b><p>${body}</p></div></div>`;
  const sourceLine = (...ids) => `<div class="source-line">Official sources:${ids.map((id) => src(id, D.sources.find((s) => s.id === id).title.split(":")[0])).join(" · ")}<br>Checked ${D.checked}. Recheck before presenting; client labels and availability can change.</div>`;
  const hero = (title, lead, chips = [], isHome = false) => `<header class="hero"><div class="hero-inner"><div class="crumbs"><a href="#/home">Solutions Engineer field guide</a><span>/</span><span>Copilot Automations · Version 2</span></div><h1>${isHome ? "Everything a Solutions Engineer<br>needs to know about<br><span>Copilot Automations</span>" : title}</h1><p class="lead">${lead}</p>${chips.length ? `<div class="chips">${chips.map((text) => `<span class="chip">${text}</span>`).join("")}</div>` : ""}</div></header>`;
  const code = () => `<div class="codeblock"><div class="code-head"><span>Read-only issue triage · copy into the actual product</span><button class="btn" data-copy="prompt">Copy prompt</button></div><pre id="boundedPrompt">${esc(D.prompt)}</pre></div>`;
  const table = (caption, headers, rows) => `<div class="table-wrap" tabindex="0" role="region" aria-label="${esc(caption)}"><table><caption>${caption}</caption><thead><tr>${headers.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell, i) => i ? `<td>${cell}</td>` : `<th scope="row">${cell}</th>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const ownership = () => table("Cloud ownership is not execution location", ["Decision", "Personal", "Shared"], [
    ["Configuration visibility / edits", "Creator only", "Repository readers / writers"],
    ["Run prompts and logs", "All repository readers", "All repository readers"],
    ["AI credits billed to", "Creator", "Repository owner (organization or user)"],
    ["GitHub action identity", "Creator", "Copilot"],
    ["Creator leaves", "Do not treat as a team-owned service", "Keeps working as a repository-owned automation"]
  ]);
  const flowNotes = [
    "Schedule, repository event or API: choose when the task runs. Multiple triggers are alternatives, not an AND condition.",
    "The saved prompt defines the job and output. Treat issue and PR content as untrusted data; do not put secrets in prompts.",
    "Selected tools define allowed actions. GitHub tools stay in the scoped repository; configured MCP tools may reach beyond it.",
    "A cloud agent session performs the work and consumes AI credits plus separately billed Actions minutes.",
    "Inspect evidence, logs and resulting changes. Keep repository review rules and a named human owner."
  ];
  const flow = () => `<div class="diagram"><div class="diagram-head">${ic("automation")}From recurring task to reviewed result<small>Select a stage to inspect</small></div><div class="flow">${[["trigger", "Trigger", "When"], ["prompt", "Prompt", "What"], ["tools", "Allowed tools", "Boundaries"], ["session", "Cloud session", "Work + evidence"], ["review", "Human review", "Accountability"]].map(([icon, title, sub], i) => `<button class="node" data-node="${i}" aria-pressed="${i === 0}">${ic(icon)}<b>${title}</b><small>${sub}</small></button>`).join("")}</div><div class="diagram-caption" id="flowNote" aria-live="polite">${flowNotes[0]}</div></div>`;
  const pilot = () => `<div class="pilot"><div><b>One owner, one task</b><span>Read-only first-pass triage in an authorized private/internal repository.</span></div><div><b>Useful, accepted outputs</b><span>Review evidence, classification quality and missing-detail questions.</span></div><div><b>Cost and effort</b><span>Compare actual credits, minutes and reviewer time with your manual baseline.</span></div><div><b>Stop criteria</b><span>Disable on harmful/incorrect output, excessive review burden or unjustified cost.</span></div></div>`;
  const synthetic = () => `${notice("Illustrative example - not a product run", "CSV export is empty after changing the date filter. Expected: rows matching the filter. Actual: empty CSV. Missing: exact date range, browser/version, reproducible steps and a sanitized example.", "warn")}<p>The assistant can recommend a category and ask for evidence; it must not claim it reproduced this bug.</p>`;
  let P = { version: 2, prep: [], rehearsed: [], theme: "auto" };
  let elapsed = 0, runningAt = null, toastTimer;
  const millis = () => Math.min(300000, elapsed + (runningAt === null ? 0 : performance.now() - runningAt));
  function toast(message, error = false) {
    const box = $("#toast"); clearTimeout(toastTimer);
    box.textContent = message; box.className = `visible${error ? " error" : ""}`;
    if (!error) toastTimer = setTimeout(() => { box.className = ""; }, 4500);
  }
  const validProgress = (p) => p && p.version === 2 && ["auto", "dark", "light"].includes(p.theme)
    && ["prep", "rehearsed"].every((key) => Array.isArray(p[key]) && p[key].length <= 6 && p[key].every((x) => Number.isInteger(x) && x >= 0 && x < 6));
  async function load() {
    try {
      const text = localStorage.getItem(storageKey);
      if (text) {
        const saved = JSON.parse(text);
        if (!validProgress(saved)) throw new Error("Invalid saved progress.");
        P = saved;
      }
    } catch (error) { toast(`Saved progress could not be loaded: ${error.message}. The guide still works; this browser's saved data was not changed.`, true); }
  }
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(P)); }
    catch (error) { toast(`Presenter progress was not saved: ${error.message}. Keep this page open; enable browser storage to retain checks and appearance.`, true); }
  }
  function theme() {
    const dark = P.theme === "dark" || (P.theme === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
  }
  function route() {
    const [section = "home", rawStep = "1"] = location.hash.replace(/^#\/?/, "").split("/");
    const step = Number(rawStep);
    return { section: section || "home", step: Number.isInteger(step) && step >= 1 && step <= 6 ? step - 1 : -1 };
  }
  function nav() {
    const r = route();
    const link = (href, label, icon) => `<a class="nav ${r.section === href ? "active" : ""}" ${r.section === href ? 'aria-current="page"' : ""} href="#/${href}">${ic(icon)}<span>${label}</span></a>`;
    side.innerHTML = `<a class="brand" href="#/home">${ic("automation")}<span><b>Copilot Automations</b><small>Everything an SE needs to know · Version 2</small></span></a>
      <div class="clock" id="clock"><div class="clock-head"><span class="clock-time" role="timer" aria-label="Demo time remaining">5:00</span><span class="clock-state">Ready</span></div><progress id="timeProgress" max="300" value="0" aria-label="Demo time used"></progress><div class="clock-now" id="clockNow">Start after preflight. Q&A is outside the timer.</div><div class="clock-actions"><button class="btn primary" id="timerToggle">Start</button><button class="btn" id="timerReset">Reset</button></div></div>
      <nav aria-label="Demo and reference">${link("home", "Overview", "automation")}${link("prep", "Preflight · outside timer", "check")}<div class="nav-label">Five-minute presenter path</div>
      ${D.steps.map((step, i) => `<a class="nav ${r.section === "demo" && r.step === i ? "active" : ""} ${P.rehearsed.includes(i) ? "done" : ""}" href="#/demo/${i + 1}" ${r.section === "demo" && r.step === i ? 'aria-current="page"' : ""}><span class="nav-num">${P.rehearsed.includes(i) ? ic("check") : i + 1}</span><span class="nav-label-text">${step.title}</span><small>${fmt(step.seconds)}</small></a>`).join("")}
      <div class="nav-label">Explore after the demo</div>${link("guide", "How to use automations", "book")}${link("guardrails", "Enterprise guardrails", "shield")}${link("faq", "Customer Q&A", "question")}${link("sources", "Sources & freshness", "link")}</nav>
      <div class="side-foot"><label for="theme">Appearance<select id="theme"><option value="auto">Match system</option><option value="light">Light</option><option value="dark">Dark</option></select></label><div>${P.rehearsed.length}/6 steps rehearsed · ${P.prep.length}/6 prep checks</div><div>GitHub Docs checked ${D.checked}</div><div>Public guide · no automations executed</div></div>`;
    $("#theme").value = P.theme;
    updateClock();
  }
  function overview() {
    return hero("", "A five-minute, evidence-led demo: save a recurring task, bound its tools, inspect the result, and keep a human owner.", ["5:00 maximum", "6 presenter steps", "20 customer answers", `Docs checked ${D.checked}`], true)
      + `<div class="page"><div class="actions"><a class="btn primary" href="#/prep">${ic("check")}Prepare the demo</a><a class="btn" href="#/demo/1">${ic("play")}Open step 1</a><a class="btn" href="#/faq">${ic("question")}Customer Q&A</a></div>`
      + notice("A presenter guide, not the automation engine", "Use the real Copilot app beside this guide for setup and run evidence. Nothing here creates schedules, accesses repositories or starts billable sessions. Reading this public guide needs no account. Personal/Shared is the ownership type of an actual cloud automation.")
      + flow() + `<h2>Your five-minute run of show</h2><div class="run-list">${D.steps.map((s, i) => `<a class="run-row" href="#/demo/${i + 1}"><span class="num">${i + 1}</span><span><b>${esc(s.title)}</b><small>${s.seconds}s · cumulative checkpoint ${fmt(starts[i] + s.seconds)}</small></span><time>${range(i)}</time>${ic("arrow")}</a>`).join("")}</div>`
      + `<h2>The customer outcome</h2><p>A developer gets a useful first pass, the team gets a repeatable checklist, and the company gets accountable automation with visible evidence. These are pilot goals, not guaranteed savings.</p>`
      + notice("Never let a live run own the clock", "Prepare an actual completed session. Wait at most 10 seconds for live progress in step 5, then switch to that evidence and identify it as a rehearsal run. Finish the timed narrative at 5:00.", "warn")
      + `<div class="actions"><a class="btn" href="downloads/presenter-notes.md" download>${ic("book")}Download presenter notes</a></div>`
      + sourceLine("concept", "app") + `</div>`;
  }
  function prepPage() {
    return hero("Preflight before you start", "Preparation is outside the five-minute presentation. Check the real environment and prepare evidence before the customer joins.", ["No repository setup from this canvas", "No live writes performed here"])
      + `<div class="page">${notice("Permission first", "These are instructions for a presenter-chosen authorized demo repository. This canvas does not provision repositories, automations, policies or paid runs. Do not use a customer production repository as an improvised demo.")}<div class="checklist">${D.prep.map(([title, body], i) => `<label class="check ${P.prep.includes(i) ? "checked" : ""}"><input type="checkbox" data-prep="${i}" ${P.prep.includes(i) ? "checked" : ""}><span><b>${title}</b><span>${body}</span></span></label>`).join("")}</div>`
      + code() + `<div class="actions"><a class="btn primary" href="#/demo/1">${ic("play")}Open step 1 · then start the clock</a><button class="btn" data-reset-prep>Clear prep checks</button></div>${sourceLine("create", "app", "concept")}</div>`;
  }
  function visual(kind) {
    if (kind === "flow") return flow();
    if (kind === "value") return synthetic() + table("Separate two independent choices", ["Dimension", "Options", "Demo choice"], [["Execution location", "Local or cloud", "Cloud: runs even when the laptop is off"], ["Cloud ownership", "Personal or shared", "Personal for this authorized presenter test"]]);
    if (kind === "prompt") return code();
    if (kind === "ownership") return ownership() + notice("Minimum credit limit is not a quoted run price", "The per-run limit must be at least 30 AI credits. Set a sufficient, pre-approved tested value; do not claim a run always costs 30 credits. Actions minutes are billed separately.", "warn");
    if (kind === "report") return `<details><summary>Illustrative report only · use actual session evidence if available</summary><p><strong>SYNTHETIC EXAMPLE - NOT AN EXECUTED RUN</strong></p><pre>Issue: &lt;your authorized demo issue URL&gt;
Classification: needs-information (example only)
Evidence: "CSV export is empty after changing the date filter."
Missing: exact date range, reproducible steps and app/browser version.
Questions: Which range? Can you provide sanitized reproduction steps?
Confidence: low - insufficient detail; no reproduction attempted.
Actions taken: none in this illustrative example.</pre></details>`
      + notice("Product fallback if app context is unclear", "On GitHub: repository Agents > Automations > select the saved automation > Run > choose the trigger > enter Resource URL for the demo issue > Run now. Open the cloud session. Do not run twice just to match the script.")
      + `<p>Compare the real report to its source issue. An asserted diagnosis without supporting evidence is not a successful demo.</p>`;
    return pilot() + notice("Self-improvement means human-reviewed proposals", "Groups with the same ownership share persistent artifacts. They can propose changes to prompts, tools and triggers; a human applies or dismisses them. Do not promise silent self-modification.");
  }
  function demoPage(index) {
    const s = D.steps[index];
    return hero(s.title, `Step ${index + 1} of 6 · ${range(index)} · ${s.seconds} seconds`, ["Say / Show / Expected result", "Actual product + prepared fallback"])
      + `<div class="page"><div class="stepper" aria-label="Jump to presenter step">${D.steps.map((step, i) => `<a href="#/demo/${i + 1}" class="${i === index ? "active" : ""} ${P.rehearsed.includes(i) ? "done" : ""}" aria-label="Step ${i + 1}: ${step.title}" ${i === index ? 'aria-current="step"' : ""}></a>`).join("")}</div>`
      + `<div class="present"><section><h2>${ic("say")}Say</h2><p>${s.say}</p></section><section><h2>${ic("play")}Show / do in the actual product</h2><ol>${s.show.map((line) => `<li>${line}</li>`).join("")}</ol></section></div>`
      + visual(s.visual) + `<dl class="notes"><dt>Expected result</dt><dd>${s.expected}</dd><dt>If it is slow</dt><dd>${s.fallback}</dd><dt>Checkpoint</dt><dd>${s.checkpoint}</dd></dl>`
      + `<div class="step-foot"><label class="rehearsed"><input type="checkbox" data-rehearsed="${index}" ${P.rehearsed.includes(index) ? "checked" : ""}>Mark step rehearsed</label><span class="spacer"></span><a class="btn" href="${index ? `#/demo/${index}` : "#/home"}">Previous</a><a class="btn primary" href="${index < 5 ? `#/demo/${index + 2}` : "#/faq"}">${index < 5 ? "Next step" : "Finish · customer Q&A"}${ic("arrow")}</a></div>${sourceLine(s.source)}</div>`;
  }
  function guide() {
    return hero("How to use automations", "The practical field guide: choose a task, configure a safe boundary, test it, and keep watching the outcomes.", ["Reference · outside the timed demo"])
      + `<div class="page"><h2>Start with the task, not the trigger</h2><p>Choose recurring work that needs context: triage, a status summary, a bug-reproduction attempt, or preparation of reviewable evidence. Keep deterministic build and deployment procedures in explicit, tested workflows. Start small and keep an accountable owner.</p>`
      + table("Configuration checklist", ["Field", "What to decide"], [["Name + prompt", "A narrow job, evidence requirements, output shape, uncertainty behavior and explicit non-goals."], ["Execution location", "Local environment or cloud. Cloud supports unattended execution when the laptop is off."], ["Cloud type", "Personal or shared; this cannot be changed after creation. Review visibility, action identity and billing."], ["Triggers", "Schedule, repository event or API. Multiple configured triggers run independently when any occurs. Narrow with supported filters."], ["Tools", "Only the capabilities the task needs. Review GitHub repository scope and MCP credentials separately."], ["Model / reasoning / agent", "Use the available controls appropriate to the task. Rehearse quality and actual usage rather than assuming a best universal setting."], ["AI credit limits", "Cloud only: per run plus period limits. A period limit does not stop in-flight runs."], ["Repository", "Authorized private/internal repository, write access to create and required policies enabled."]])
      + `<h2>Manual setup in the Copilot app</h2><ol><li>Open <b>Automations > Create automation > Create manually</b>.</li><li>Name it, enable <b>Run in the cloud</b> if needed, and choose a trigger.</li><li>For issue/PR cloud triggers, review resource write scope, <b>Only people</b>, and <b>Require write access to trigger</b>.</li><li>Choose <b>Personal</b> or <b>Shared</b>, then select the minimal <b>Tools</b>.</li><li>Write the prompt; optionally expand <b>AI credit limits</b>. Choose model, reasoning effort and agent.</li><li>Select the repository or local folder. Click <b>Create</b> to save, or the dropdown's <b>Create and run</b> only when a test is authorized.</li></ol>`
      + `<h2>Copilot-assisted creation</h2><p>In the app's creation flow, choose the repository, describe the desired recurring task, choose the cloud Type and click <b>Start session</b>. Copilot helps clarify triggers, tools and prompt. Review the final configuration; assistance does not remove your responsibility for scope, cost or permission.</p>`
      + `<h2>Test and operate</h2><p>Use a saved card's play button to run on demand. On GitHub, use <b>Run</b>, choose a trigger and provide the relevant <b>Resource URL</b>; a Manual trigger can accept Context. Inspect the cloud session, outputs and usage. Review revisions when editing. Disable or delete unneeded automations, and inspect active sessions separately.</p>`
      + `<h2>Groups, reuse and lifecycle</h2><p>Use a group when several focused automations benefit from shared artifacts, not just because one task has several steps. Same-ownership group members share persistent artifacts; other access remains permission-dependent. Review proposed improvements before applying them. To reuse an automation, copy it to another repository or share a snapshot link and review the new copy's repository, tools and owner.</p>`
      + table("Choose the right automation layer", ["Approach", "Best fit", "Configuration lifecycle"], [["GitHub Actions", "Explicit CI/CD jobs, fixed steps and deterministic checks", "Workflow files in Git"], ["Copilot Automations", "Recurring context-sensitive cloud-agent tasks with configured tools", "Stored separately from Git; management UI has revision history"], ["GitHub Agentic Workflows", "Agent-based repository work with as-code review and supported engine choice", "Markdown/frontmatter compiled into .lock.yml; commit and review both files"]])
      + sourceLine("app", "create", "concept", "agentic") + `</div>`;
  }
  function guardrails() {
    return hero("Enterprise guardrails", "Make access, identity, data visibility, cost and human accountability visible before enabling recurring work.", ["Least privilege", "Evidence before trust", "No review bypass"])
      + `<div class="page">${flow()}${ownership()}`
      + notice("Personal configuration does not mean private runs", "Anyone with repository read access can see personal and shared cloud sessions, including prompts and logs. Use no secrets in prompts; follow the repository's configured secrets and variables approach.", "warn")
      + `<h2>Layer the boundaries</h2><ol><li><b>Policy and repository:</b> cloud availability and automations controls must allow the repository; shared organization billing must also be allowed. Organization settings cannot override a restrictive enterprise policy.</li><li><b>Who can trigger:</b> keep writer-only events by default. Choose Only people to avoid Copilot-driven event loops. Some GitHub App-authored events remain filtered.</li><li><b>What can act:</b> allow only necessary tools. A natural-language restriction is not an enforcement mechanism.</li><li><b>Where tools can write:</b> issue/PR event scopes can limit GitHub writes to the triggering resource plus new resources. MCP access is governed separately by server configuration and credentials.</li><li><b>Review:</b> inspect prompts, logs and outputs; repository checks/review rules remain. Actions workflows on Copilot PRs require writer approval by default.</li></ol>`
      + table("Cost controls are not all the same", ["Control", "Effect", "Important limit"], [["Per run", "Stops a run on reaching its AI credit limit", "Minimum 30 AI credits; not a promised run price"], ["Daily", "Stops NEW runs until next day at 00:00 UTC", "Does not stop an in-flight run"], ["Weekly", "Stops NEW runs until Monday at 00:00 UTC", "Does not stop an in-flight run"], ["Monthly", "Stops NEW runs until first day of next month at 00:00 UTC", "Does not stop an in-flight run"], ["GitHub Actions minutes", "Separate billing to repository owner", "AI credit limits are not an Actions-minute quote"]])
      + `<h2>A safe adoption loop</h2>${pilot()}${notice("Responsible expert answer", "The platform supplies controls; you still need a scoped task, reviewed credentials, untrusted-input handling, evidence checks and a stop path. Do not promise deterministic correctness or claim that prompt injection is eliminated.")}`
      + sourceLine("concept", "security", "admin", "create") + `</div>`;
  }
  function faqPage() {
    const categories = [...new Set(D.faq.map((q) => q[0]))];
    return hero("Customer questions, answered", "Search concise, source-linked answers. Treat this as a conversation aid, not a substitute for checking the customer's current plan and policies.", ["20 answers", "Outside the five-minute demo"])
      + `<div class="page"><div class="search"><div><label for="qaSearch">Search questions and answers</label><input id="qaSearch" type="search" placeholder="Try billing, laptop, privacy, MCP..." autocomplete="off"></div><div><label for="qaCategory">Topic</label><select id="qaCategory"><option value="">All topics</option>${categories.map((category) => `<option>${category}</option>`).join("")}</select></div></div><div id="resultCount" class="result-count" aria-live="polite"></div><div id="qaResults"></div>${sourceLine("concept", "create")}</div>`;
  }
  function filterFaq() {
    const query = $("#qaSearch").value.trim().toLowerCase(), category = $("#qaCategory").value;
    const answers = D.faq.filter((row) => (!category || row[0] === category) && row.slice(0, 3).join(" ").toLowerCase().includes(query));
    $("#resultCount").textContent = `${answers.length} of ${D.faq.length} answers`;
    $("#qaResults").innerHTML = answers.length ? answers.map(([topic, question, answer, id]) => `<details><summary>${esc(question)}<span class="faq-category">${esc(topic)}</span></summary><p>${esc(answer)}</p><div class="source-line">${src(id)} · checked ${D.checked}</div></details>`).join("") : `<div class="empty">No matching answers. Try another word or choose All topics.</div>`;
  }
  function sources() {
    return hero("Sources and freshness", "Grounded in current official GitHub Docs, with demo recommendations labeled as recommendations rather than product promises.", [`Checked ${D.checked}`, "Official sources only"])
      + `<div class="page">${notice("A point-in-time field guide", "The public documentation was checked without signing in on " + D.checked + ". Reopen the linked pages before a customer demo, especially availability, client requirements, billing and administrator controls. No product launch date, fixed price, accuracy rate or ROI is claimed here.")}<ul class="source-list">${D.sources.map((s) => `<li>${src(s.id, s.title)}<small>${esc(s.url)}</small></li>`).join("")}</ul><h2>How to present uncertainty</h2><p>Say what you configured, what the actual session shows and what you have not verified. All sample issue text and the illustrative report in this guide are synthetic. A prepared completed session is valid evidence when you disclose its timing; a mock is never proof of live execution. Do not publish private run links, logs or customer data with this public site.</p><h2>About Version 2</h2><p>This is a static, public-source presenter guide. It needs no account, API, local server or Copilot runtime. Prep checks, rehearsed steps and appearance are stored only in your browser on this site's origin; the timer is temporary per page. There are no analytics, account connections or billable operations.</p><p><a href="SOURCES.md">Public-source provenance</a> · <a href="ASSET-NOTICES.md">Asset and font notices</a> · <a href="downloads/presenter-notes.md" download>Presenter notes</a></p></div>`;
  }
  function render() {
    const r = route();
    nav();
    const pages = { home: overview, prep: prepPage, guide, guardrails, faq: faqPage, sources };
    if (r.section === "demo" && r.step >= 0) view.innerHTML = demoPage(r.step);
    else if (pages[r.section]) view.innerHTML = pages[r.section]();
    else view.innerHTML = hero("Page not found", "This demo link is not valid.") + '<div class="page"><a class="btn" href="#/home">Open overview</a></div>';
    if (r.section === "faq") filterFaq();
    document.body.classList.remove("nav-open"); $("#menu").setAttribute("aria-expanded", "false");
    main.scrollTop = 0;
  }
  function updateClock() {
    const ms = millis(), seconds = ms / 1000;
    if (ms >= 300000 && runningAt !== null) {
      elapsed = 300000; runningAt = null;
      toast("5:00 reached. Finish the timed story; move to customer Q&A.");
    }
    const active = Math.max(0, starts.findLastIndex((start) => seconds >= start));
    if (!$(".clock-time")) return;
    $(".clock-time").textContent = fmt(Math.ceil((300000 - ms) / 1000));
    $("#mobileClock").textContent = $(".clock-time").textContent;
    $(".clock-state").textContent = ms >= 300000 ? "Finished" : runningAt !== null ? "Running" : ms ? "Paused" : "Ready";
    $("#clock").classList.toggle("over", ms >= 300000);
    $("#timeProgress").value = seconds;
    $("#timerToggle").textContent = runningAt !== null ? "Pause" : ms ? "Resume" : "Start";
    $("#timerToggle").disabled = ms >= 300000;
    $("#clockNow").textContent = ms >= 300000 ? "Stop the demo. Q&A is outside the timer." : ms ? `Checkpoint ${fmt(starts[active] + D.steps[active].seconds)} · ${D.steps[active].title}` : "Start after preflight. Q&A is outside the timer.";
  }
  function toggleTimer() {
    if (millis() >= 300000) return;
    if (runningAt !== null) { elapsed = millis(); runningAt = null; } else runningAt = performance.now();
    updateClock();
  }
  document.addEventListener("click", async (event) => {
    if (event.target.closest("aside a")) {
      document.body.classList.remove("nav-open"); $("#menu").setAttribute("aria-expanded", "false");
    }
    if (event.target.closest("#timerToggle")) toggleTimer();
    if (event.target.closest("#timerReset")) { elapsed = 0; runningAt = null; updateClock(); }
    if (event.target.closest("#menu")) { const open = document.body.classList.toggle("nav-open"); $("#menu").setAttribute("aria-expanded", String(open)); }
    const node = event.target.closest("[data-node]");
    if (node) {
      document.querySelectorAll("[data-node]").forEach((el) => el.setAttribute("aria-pressed", String(el === node)));
      $("#flowNote").textContent = flowNotes[Number(node.dataset.node)];
    }
    if (event.target.closest("[data-reset-prep]")) { P.prep = []; save(); render(); toast("Preflight checks cleared."); }
    const copy = event.target.closest("[data-copy]");
    if (copy) {
      try { await navigator.clipboard.writeText(D.prompt); toast("Bounded prompt copied. Review tools and repository before saving."); }
      catch { toast("Clipboard permission is unavailable. Select and copy the prompt text manually.", true); }
    }
  });
  document.addEventListener("change", (event) => {
    const target = event.target;
    if (target.id === "theme") { P.theme = target.value; theme(); save(); }
    if (target.id === "qaCategory") filterFaq();
    for (const [attribute, key] of [["prep", "prep"], ["rehearsed", "rehearsed"]]) {
      if (target.dataset[attribute] !== undefined) {
        const i = Number(target.dataset[attribute]);
        P[key] = target.checked ? [...new Set([...P[key], i])] : P[key].filter((x) => x !== i);
        save(); nav();
        target.closest(".check")?.classList.toggle("checked", target.checked);
      }
    }
  });
  document.addEventListener("input", (event) => { if (event.target.id === "qaSearch") filterFaq(); });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") { document.body.classList.remove("nav-open"); $("#menu").setAttribute("aria-expanded", "false"); }
    if (event.target.closest("input,textarea,select") || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    if (event.key.toLowerCase() === "t") { event.preventDefault(); toggleTimer(); }
  });
  const media = matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", theme);
  addEventListener("hashchange", () => { render(); main.focus({ preventScroll: true }); });
  load().then(() => { theme(); render(); setInterval(updateClock, 250); });
})();
