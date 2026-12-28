const app = document.querySelector("#app");
const header = document.querySelector("#header-tools");
const overlay = document.querySelector("#overlay");
const storageKey = "lamplight-agency-v1";

let state = readSave();
let screen = "title";
let selected = state?.detective || "james";
let current = null;
let line = 0;
let area = null;
let interview = null;
let ending = null;
let lastTrigger = null;
let suspendedDialog = null;

function readSave() {
  try {
    const save = JSON.parse(localStorage.getItem(storageKey));
    if (!save || !Object.hasOwn(detectives, save.detective)) return null;

    const progress = Object.fromEntries(cases.map(file => {
      const old = save.progress?.[file.id];
      const found = file.clues.filter(clue => Array.isArray(old?.found) && old.found.includes(clue.id)).map(clue => clue.id);
      const statements = interviewClues(file).filter(clue => Array.isArray(old?.statements) && old.statements.includes(clue.id)).map(clue => clue.id);
      const interviewed = file.suspects.filter(id => Array.isArray(old?.interviewed) && old.interviewed.includes(id));
      const exchanges = allExchanges(file).filter(exchange => Array.isArray(old?.exchanges) && old.exchanges.includes(exchange.key)).map(exchange => exchange.key);
      const opened = old?.opened === true || old?.solved === true || save.active === file.id || found.length > 0 || statements.length > 0 || interviewed.length > 0;
      return [file.id, { found, statements, interviewed, exchanges, opened, solved: old?.solved === true }];
    }));
    return {
      detective: save.detective,
      introDone: save.introDone === true,
      goalSeen: save.goalSeen === true,
      active: cases.some(file => file.id === save.active) ? save.active : null,
      progress
    };
  } catch {
    return null;
  }
}

function saveGame() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // The current game still works when storage is disabled.
  }
}

function record(file = current) {
  return state?.progress[file.id];
}

function portrait(id, className, speaking = false) {
  const person = detectives[id] ?? suspects[id];
  const suffix = speaking ? "-speak" : "";
  return `<img class="${className}" src="assets/${id}${suffix}.png" alt="${person.name}">`;
}

function button(label, action, style = "", attributes = "") {
  return `<button type="button" class="button ${style}" data-action="${action}" ${attributes}>${label}</button>`;
}

function bookButton(style = "", iconOnly = false) {
  return button(`<span class="book-icon" aria-hidden="true"></span>${iconOnly ? "" : "Casebook"}`, "notebook",
    `book-button ${style}`, 'aria-label="Open casebook" title="Casebook"');
}

function sceneHeader(title, returnText, action, book = true) {
  return `<header class="scene-hud">
    <div class="scene-heading">
      ${button(returnText, action, "scene-button scene-return")}
      <h1>${title}</h1>
    </div>
    ${book ? bookButton("scene-button scene-book", true) : ""}
  </header>`;
}

function show(next) {
  screen = next;
  render();
  window.scrollTo(0, 0);
  const heading = app.querySelector("h1");
  if (heading) {
    heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: true });
  }
  if (next === "board" && !state.goalSeen) showGoal();
}

function dialogueLine(id, text, controls) {
  return `<div class="dialogue-box">
    <div class="speaker">${(detectives[id] ?? suspects[id]).name}</div>
    <p class="dialogue-text" tabindex="-1" aria-live="polite">${text}</p>
    ${controls}
  </div>`;
}

function render() {
  const inScene = ["intro", "suspects", "interview", "map", "scene", "ending", "resolved"].includes(screen);
  document.body.classList.toggle("in-scene", inScene);
  header.innerHTML = inScene ? "" : `
    ${screen !== "title" ? `<span class="header-caption">DETECTIVE ${detectives[state.detective].name.toUpperCase()}</span>` : ""}
    ${bookButton("quiet")}
    ${screen !== "title" ? button("Menu", "home", "quiet") : ""}`;

  if (screen === "title") renderTitle();
  if (screen === "intro") renderIntro();
  if (screen === "board") renderBoard();
  if (screen === "suspects") renderSuspects();
  if (screen === "interview") renderInterview();
  if (screen === "map") renderMap();
  if (screen === "scene") renderScene();
  if (screen === "ending") renderEnding();
  if (screen === "resolved") renderResolution();
}

function renderTitle() {
  app.innerHTML = `
    <section class="landing">
      <div class="landing-story">
        <div class="story-copy">
          <div class="eyebrow"><span class="dash"></span> BRAMBLEWICK AFTER DARK</div>
          <h1>The Lamplight<br><em>Agency</em></h1>
          <div class="flourish" aria-hidden="true">✦</div>
          <p>When the city goes quiet, the cases come knocking.</p>
        </div>
      </div>
      <div class="selection">
        <div class="eyebrow">AGENCY PERSONNEL</div>
        <h2>Choose your detective</h2>
        <div class="profiles" role="group" aria-label="Detective">
          ${Object.entries(detectives).map(([id, person]) => `
            <button type="button" class="profile" data-action="select" data-id="${id}" aria-pressed="${selected === id}">
              <div class="profile-art ${id}">
                <span class="profile-mark" aria-hidden="true">${selected === id ? "✓" : "◇"}</span>
                ${portrait(id, "profile-portrait")}
              </div>
              <span class="profile-name">${person.name}</span>
              <span class="profile-trait">${person.specialty}</span>
              <span class="profile-description">${person.description}</span>
            </button>
          `).join("")}
        </div>
        <div class="start-actions">
          ${button(`${state?.detective === selected ? "Continue" : "Begin"} investigation <span aria-hidden='true'>→</span>`, "begin", "primary stretch")}
          ${state && state.detective !== selected ? button(`Continue as ${detectives[state.detective].name}`, "resume", "quiet") : ""}
        </div>
      </div>
    </section>`;
}

function renderIntro() {
  const person = detectives[state.detective];
  app.innerHTML = `
    <section class="story-frame full-story">
      ${sceneHeader("Lamplight Agency", "← Menu", "home")}
      ${portrait(state.detective, "dialogue-portrait", line % 2 === 0)}
      ${dialogueLine(state.detective, person.intro[line], `
        <div class="dialogue-nav">
          <div class="dialogue-progress" aria-label="Line ${line + 1} of ${person.intro.length}">
            ${person.intro.map((_, index) => `<span class="${index <= line ? "filled" : ""}"></span>`).join("")}
          </div>
          ${button(line + 1 === person.intro.length ? "Open case files →" : "Continue →", "advance", "primary")}
        </div>`)}
    </section>`;
}

function renderBoard() {
  const closed = cases.filter(file => record(file).solved).length;
  app.innerHTML = `
    <section class="case-board">
      <div class="eyebrow"><span class="dash"></span> THE AGENCY DESK</div>
      <h1>Case files</h1>
      <p class="lede">${closed === cases.length ? "Both files are closed. Bramblewick can sleep easy tonight." : "Two envelopes are waiting under the desk lamp."}</p>
      <div class="case-grid">
        ${cases.map(file => {
          const entry = record(file);
          const status = entry.solved ? "Closed" : entry.found.length || entry.interviewed.length ? "In progress" : "Open";
          return `
            <button class="case-card" type="button" data-action="case" data-id="${file.id}">
              <img src="assets/${file.id}-map.jpg" alt="">
              <span class="case-card-content">
                <span class="eyebrow">FILE ${file.number} <span class="case-status">${status}</span></span>
                <span class="case-card-title">${file.title}</span>
                <span class="case-card-place">${file.place} <span aria-hidden="true">→</span></span>
              </span>
            </button>`;
        }).join("")}
      </div>
    </section>`;
}

function showGoal() {
  state.goalSeen = true;
  saveGame();
  openOverlay(`
    <div class="eyebrow">YOUR ASSIGNMENT</div>
    <h2 id="overlay-title" tabindex="-1">Recover what went missing</h2>
    <p>Find who moved the missing object and where they hid it. Back your theory with three clues.</p>
    ${button("Choose a case →", "close", "primary")}`);
}

function renderSuspects() {
  const interviewed = record().interviewed;
  app.innerHTML = `
    <section class="suspect-stage" style="--stage-art:url(assets/agency.jpg)">
      ${sceneHeader("Meet the suspects", "← Cases", "board")}
      <div class="suspect-board">
      <p class="case-briefing">${current.briefing}</p>
      <div class="suspect-grid">
        ${current.suspects.map(id => {
          const person = suspects[id];
          const done = interviewed.includes(id);
          return `
            <button type="button" class="suspect-card" data-action="talk" data-id="${id}">
              <span class="suspect-art">${portrait(id, "")}</span>
              <span class="suspect-details">
                <span class="eyebrow">${person.role}</span>
                <span class="suspect-name">${person.name}</span>
                <span class="suspect-description">${person.description}</span>
                <span class="suspect-action">${done ? "Talk again" : "Start interview"} <span aria-hidden="true">→</span></span>
              </span>
            </button>`;
        }).join("")}
      </div>
      <div class="suspect-footer">${interviewed.length ? button("Overhead map →", "map", "scene-button scene-primary") : '<p>Interview someone to open the map.</p>'}</div>
      </div>
    </section>`;
}

function renderInterview() {
  const { id, round, stage, choice } = interview;
  const detective = state.detective;
  const person = suspects[id];
  const topic = person.rounds[round];
  const choices = availableReplies(id, round);
  const answering = stage === "answer";
  const choosing = stage === "choose";
  const suspectSpeaks = stage === "opening" || answering;
  const speaker = suspectSpeaks ? id : detective;
  const latest = round === person.rounds.length - 1;
  const text = {
    opening: person.opening,
    choose: topic.prompt,
    question: choice?.line,
    answer: choice?.response
  }[stage];
  const nextLabel = answering ? (latest ? "Finish interview →" : "Ask a follow-up →") : "Continue →";
  const controls = choosing ? `
    <div class="reply-options" role="group" aria-label="Choose what your detective says">
      ${choices.map((reply, index) => button(reply.line, "reply", "reply-button", `data-index="${index}"`)).join("")}
    </div>` : `
    <div class="dialogue-nav">
      <span class="dialogue-result" role="status">${answering && choice.clue ? "✓ Statement in casebook" : ""}</span>
      ${button(nextLabel, "interview-next", "primary")}
    </div>`;

  renderConversation(id, speaker, text, controls, {
    backLabel: "← Suspects", backAction: "suspects", speaking: !choosing
  });
}

function renderConversation(id, speaker, text, controls, { backLabel, backAction, speaking }) {
  const detective = state.detective;
  const detectiveActive = speaker === detective;
  app.innerHTML = `
    <section class="interview-frame full-interview">
      ${sceneHeader(suspects[id].name, backLabel, backAction, false)}
      <div class="interview-content">
        <div class="interview-cast">
          ${portrait(detective, detectiveActive ? "speaking" : "listening", detectiveActive && speaking)}
          ${portrait(id, detectiveActive ? "listening" : "speaking", !detectiveActive && speaking)}
        </div>
        ${dialogueLine(speaker, text, controls)}
      </div>
    </section>`;
}

function renderMap() {
  const found = record().found;
  const evidenceCount = collectedEvidence().length;
  const ready = evidenceCount >= current.proof.length;
  app.innerHTML = `
    <section class="playfield map-playfield" style="--stage-art:url(assets/${current.id}-map.jpg);--portrait-art:url(assets/${current.id}-map-portrait.jpg)">
      ${sceneHeader(current.title, "← Cases", "board")}
      <div class="site-map">
        <picture>
          <source media="(max-aspect-ratio: 4/5)" srcset="assets/${current.id}-map-portrait.jpg">
          <img src="assets/${current.id}-map.jpg" alt="Overhead floor plan of ${current.place}">
        </picture>
        ${current.areas.map(zone => `
          <button type="button" class="map-zone ${found.includes(zone.id) ? "searched" : ""}" data-action="area" data-id="${zone.id}"
            style="--x:${zone.x}%;--y:${zone.y}%;--portrait-x:${zone.portrait[0]}%;--portrait-y:${zone.portrait[1]}%"
            aria-label="${zone.name}${found.includes(zone.id) ? ", searched" : ", unsearched"}">
            <span class="map-pin" aria-hidden="true">${found.includes(zone.id) ? "✓" : "◇"}</span>
            <span class="map-label">${zone.name}</span>
          </button>`).join("")}
      </div>
      <div class="scene-dock">
        <div class="search-progress" aria-label="${found.length} of ${current.areas.length} areas searched">
          <span>Areas searched</span><strong>${found.length} / ${current.areas.length}</strong>
        </div>
        <div class="scene-actions">
          ${button("Suspects", "suspects", "scene-button")}
          ${button(ready ? "Deduce →" : `Deduce ${evidenceCount} / ${current.proof.length}`, "deduce", "scene-button scene-primary", ready ? "" : 'disabled title="Collect three clues to make a deduction"')}
        </div>
      </div>
    </section>`;
}

function renderScene() {
  const clue = current.clues.find(item => item.id === area.id);
  const found = record().found.includes(clue.id);
  app.innerHTML = `
    <section class="playfield closeup-playfield">
      ${sceneHeader(area.name, "← Map", "map")}
      <div class="scene-view" style="--focus-x:${clue.x / 100};--focus-y:${clue.y / 100}">
        <img src="assets/${current.id}.jpg" alt="${area.name} at ${current.place}">
        <button class="hotspot ${found ? "found" : ""}" type="button"
          style="--x:${clue.x}%;--y:${clue.y}%;--w:${clue.w}%;--h:${clue.h}%"
          data-action="inspect" data-id="${clue.id}" aria-label="${clue.name}${found ? ", logged" : ""}">
          <span class="spot-dot" aria-hidden="true">${found ? "✓" : "+"}</span>
          <span class="spot-label" aria-hidden="true">${clue.name}</span>
        </button>
      </div>
    </section>`;
}

function renderResolution() {
  app.innerHTML = `
    <section class="resolution full-resolution" style="--location:url(assets/${current.id}-map.jpg)">
      ${sceneHeader("Case closed", "← Cases", "board")}
      <div class="resolution-content">
        <h2>${current.title}</h2>
        <p class="verdict">${suspects[current.suspects[current.answer]].name} moved the ${current.id === "observatory" ? "star" : "music box"}.</p>
        <p>${current.solution}</p>
        ${button("Return to case files →", "board", "primary")}
      </div>
    </section>`;
}

function renderEnding() {
  const id = current.suspects[current.answer];
  const { opening, choices } = current.ending;
  const choosing = ending.stage === "choice";
  const responding = ending.stage === "reply";
  const text = responding ? ending.reply.response : choosing ? "What do you say?" : opening;
  const controls = choosing ? `
    <div class="reply-options" role="group" aria-label="Choose what your detective says">
      ${choices.map((reply, index) => button(reply.line, "ending-reply", "reply-button", `data-index="${index}"`)).join("")}
    </div>` : `
    <div class="dialogue-nav ending-nav">${responding ? button("Close the case →", "resolution", "primary") : button("Continue →", "ending-next", "primary")}</div>`;
  renderConversation(id, responding ? id : state.detective, text, controls, {
    backLabel: "Case summary →", backAction: "resolution", speaking: !choosing
  });
}

function openOverlay(content, notebookShortcut = true, style = "") {
  if (!overlay.open) lastTrigger = document.activeElement;
  overlay.className = style;
  overlay.classList.toggle("has-book-shortcut", notebookShortcut);
  overlay.innerHTML = `<button type="button" class="close" data-action="close" aria-label="Close">×</button>${content}`;
  if (notebookShortcut) overlay.insertAdjacentHTML("afterbegin", bookButton("quiet modal-book", true));
  if (!overlay.open) overlay.showModal();
  overlay.querySelector("h2")?.focus();
}

function closeOverlay() {
  if (!suspendedDialog) {
    overlay.close();
    return;
  }
  const { content, focus, scroll, className } = suspendedDialog;
  suspendedDialog = null;
  overlay.replaceChildren(...content);
  overlay.className = className;
  overlay.scrollTop = scroll;
  focus?.focus({ preventScroll: true });
}

function inspect(id) {
  const clue = current.clues.find(item => item.id === id);
  if (clue.puzzle && !record().found.includes(id)) {
    const puzzle = fieldPuzzles[clue.puzzle];
    openOverlay(`
      <div class="eyebrow">${clue.name.toUpperCase()}</div>
      <h2 id="overlay-title" tabindex="-1">${puzzle.title}</h2>
      <p>${puzzle.prompt}</p>
      <div class="field-puzzle"></div>`, true, "challenge-dialog");
    puzzle.render(overlay.querySelector(".field-puzzle"), () => logClue(clue));
    return;
  }
  logClue(clue);
}

function logClue(clue) {
  const found = record().found;
  const alreadyFound = found.includes(clue.id);
  if (!alreadyFound) {
    found.push(clue.id);
    saveGame();
    renderScene();
    const hotspot = app.querySelector(".hotspot");
    if (overlay.open) lastTrigger = hotspot;
    else hotspot.focus({ preventScroll: true });
  }

  openOverlay(`
    <div class="eyebrow">${alreadyFound ? "CASEBOOK ENTRY" : "EVIDENCE LOGGED"} · ${clue.name.toUpperCase()}</div>
    <h2 id="overlay-title" tabindex="-1">${clue.title}</h2>
    <p>${clue.detail}</p>
    <div class="observation">
      ${portrait(state.detective, "mini-portrait", true)}
      <div><strong>${detectives[state.detective].name}</strong><p>“${clue[state.detective]}”</p></div>
    </div>
    ${button("Back to the scene →", "close", "primary")}`);
}

function showNotebook() {
  if (screen === "interview" || screen === "ending") return;
  if (overlay.open) {
    suspendedDialog = {
      content: [...overlay.childNodes],
      focus: document.activeElement,
      scroll: overlay.scrollTop,
      className: overlay.className
    };
  }
  const file = cases.find(item => item.id === state?.active) ?? cases.find(item => record(item)?.opened) ?? cases[0];
  renderNotebook(file.id);
}

function renderNotebook(id) {
  const file = cases.find(item => item.id === id);
  const log = record(file);
  const opened = log?.opened;
  const objects = opened ? file.clues.filter(clue => log.found.includes(clue.id)) : [];
  const statements = opened ? interviewClues(file).filter(clue => log.statements.includes(clue.id)) : [];
  const conversations = opened ? allExchanges(file).filter(exchange => log.exchanges.includes(exchange.key)) : [];
  const oldStatements = statements.filter(clue => !conversations.some(exchange => exchange.clue?.id === clue.id));

  openOverlay(`
    <div class="book-cover-heading">
      <h2 id="overlay-title" tabindex="-1"><span class="book-icon" aria-hidden="true"></span>Casebook</h2>
      <div class="book-tabs" role="group" aria-label="Case file">
        ${cases.map(item => button(item.title, "book-case", "book-tab", `data-id="${item.id}" aria-pressed="${item.id === id}"`)).join("")}
      </div>
    </div>
    <div class="book-spread">
    ${opened ? `
      <section class="book-page book-left" aria-labelledby="book-suspects">
        <p class="book-running-head">${file.place}</p>
        <h3 id="book-suspects" class="notes-heading">Suspect profiles</h3>
        ${file.suspects.map(personId => {
          const person = suspects[personId];
          const history = conversations.filter(exchange => exchange.personId === personId);
          const older = oldStatements.filter(clue => clue.source === person.name);
          const status = log.interviewed.includes(personId) ? "Interviewed" : history.length ? "Interview started" : "Awaiting interview";
          return `
            <details class="book-profile">
              <summary>
                ${portrait(personId, "mini-portrait")}
                <span><strong>${person.name}</strong><small>${person.role} · ${status}</small></span>
              </summary>
              <p>${person.description}</p>
              ${history.map(exchange => `
                <div class="book-exchange">
                  <strong>${exchange.line}</strong>
                  <p>“${exchange.response}”</p>
                  ${exchange.clue ? `<span class="book-evidence-tag">Statement · ${exchange.clue.title}</span>` : ""}
                </div>`).join("")}
              ${older.map(clue => `<div class="book-exchange"><strong>${clue.title}</strong><p>“${clue.detail}”</p></div>`).join("")}
            </details>`;
        }).join("")}
      </section>
      <div class="book-page book-right">
        <p class="book-running-head">${file.title}</p>
      <section aria-labelledby="book-objects">
        <h3 id="book-objects" class="notes-heading">Physical evidence · ${objects.length}</h3>
        ${objects.length ? `<ul class="notes">${objects.map(clue => `<li class="book-clue"><span class="book-clue-photo">${evidencePicture(file, clue.id)}</span><div><strong>${clue.title}</strong><p>${clue.detail}</p></div></li>`).join("")}</ul>` : "<p>No physical evidence logged yet.</p>"}
      </section>
      <section aria-labelledby="book-statements">
        <h3 id="book-statements" class="notes-heading">Witness statements · ${statements.length}</h3>
        ${statements.length ? `<ul class="notes">${statements.map(clue => `<li><strong>${clue.title}</strong><p>${clue.source} said, “${clue.detail}”</p></li>`).join("")}</ul>` : "<p>No witness statements logged yet.</p>"}
      </section>
      </div>` : `<section class="book-page book-left"><p class="book-running-head">${file.place}</p><h3 class="notes-heading">${file.title}</h3><p>Take this case to open the file.</p></section>
        <div class="book-page book-right empty-page" aria-hidden="true"><span class="book-icon"></span></div>`}
    </div>`, false, "casebook-dialog");
  overlay.scrollTop = 0;
}

function collectedEvidence() {
  const log = record();
  return [
    ...current.clues.filter(clue => log.found.includes(clue.id)),
    ...interviewClues(current).filter(clue => log.statements.includes(clue.id))
  ];
}

function showDeduction() {
  const evidence = collectedEvidence();
  if (evidence.length < current.proof.length) return;
  const suspectCards = current.suspects.map((id, index) =>
    deductionCard("suspect", index, suspects[id].name, portrait(id, ""), suspects[id].role));
  const locationCards = current.recovery.places.map((place, index) =>
    deductionCard("place", index, place, evidencePicture(current, current.recovery.areas[index])));
  openOverlay(`
    <div class="eyebrow">${current.title.toUpperCase()}</div>
    <h2 id="overlay-title" tabindex="-1">Deduction board</h2>
    <form id="deduction" class="deduction-board">
      <div class="theory-groups">
        <fieldset>
          <legend>Who moved it?</legend>
          <div class="theory-cards">${suspectCards.join("")}</div>
        </fieldset>
        <fieldset>
          <legend>Where did they hide it?</legend>
          <div class="theory-cards">${locationCards.join("")}</div>
        </fieldset>
      </div>
      <fieldset>
        <legend>Pin three clues</legend>
        <div class="theory-cards evidence-cards">
          ${evidence.map(clue => {
            const person = current.suspects.find(id => suspects[id].name === clue.source);
            return deductionCard("proof", clue.id, clue.title, person ? portrait(person, "") : evidencePicture(current, clue.id), person ? "Statement" : "Scene clue");
          }).join("")}
        </div>
      </fieldset>
      <div class="deduction-submit">
        <p id="feedback" role="status"></p>
        <div><span id="pinned-count" aria-live="polite">0 / 3 clues pinned</span><button class="button primary" type="submit">Submit theory →</button></div>
      </div>
    </form>`, true, "deduction-dialog");
}

function evidencePicture(file, id) {
  const clue = file.clues.find(item => item.id === id);
  const position = (coordinate, zoom) => Math.min(100, Math.max(0, (coordinate * zoom - 50) / (zoom - 1)));
  return `<span class="evidence-picture" aria-hidden="true" style="--evidence-art:url(assets/${file.id}.jpg);--crop-x:${position(clue.x, 3.1)}%;--crop-y:${position(clue.y, 2.4)}%"></span>`;
}

function deductionCard(group, value, title, image, detail = "") {
  return `<label class="deduction-card card-${group}">
    <input type="${group === "proof" ? "checkbox" : "radio"}" name="${group}" value="${value}">
    <span class="deduction-photo">${image}<span class="card-tack" aria-hidden="true"></span></span>
    <span class="deduction-label"><strong>${title}</strong>${detail ? `<small>${detail}</small>` : ""}</span>
  </label>`;
}

function chooseCase(id) {
  current = cases.find(file => file.id === id);
  area = null;
  interview = null;
  ending = null;
  state.active = id;
  record().opened = true;
  saveGame();
  show(record().solved ? "resolved" : record().interviewed.length ? "map" : "suspects");
}

function startInterview(id) {
  interview = { id, round: 0, stage: "opening", choice: null };
  show("interview");
}

function showInterviewLine() {
  renderInterview();
  app.querySelector(".dialogue-text").focus({ preventScroll: true });
}

function availableReplies(id, roundIndex) {
  const round = suspects[id].rounds[roundIndex];
  const replies = roundExchanges(id, roundIndex);
  if (round.followUp && round.followUp.requires.every(clue => record().found.includes(clue))) {
    return [replies[0], replies[1], replies[3]];
  }
  return replies.slice(0, 3);
}

function chooseReply(index) {
  interview.choice = availableReplies(interview.id, interview.round)[index];
  interview.stage = "question";
  showInterviewLine();
}

function nextInterviewLine() {
  const log = record();
  const person = suspects[interview.id];
  if (interview.stage === "opening") {
    interview.stage = "choose";
  } else if (interview.stage === "question") {
    interview.stage = "answer";
    const clue = interview.choice.clue;
    if (!log.exchanges.includes(interview.choice.key)) log.exchanges.push(interview.choice.key);
    if (clue && !log.statements.includes(clue.id)) log.statements.push(clue.id);
    saveGame();
  } else if (interview.stage === "answer") {
    if (interview.round === person.rounds.length - 1) {
      if (!log.interviewed.includes(interview.id)) {
        log.interviewed.push(interview.id);
        saveGame();
      }
      show("suspects");
      return;
    }
    interview.round++;
    interview.stage = "choose";
  }
  showInterviewLine();
}

function begin() {
  if (state?.detective === selected) {
    resume();
    return;
  }
  if (state) {
    openOverlay(`
      <div class="eyebrow">AGENCY PERSONNEL</div>
      <h2 id="overlay-title" tabindex="-1">Start over as ${detectives[selected].name}?</h2>
      <p>This replaces your saved investigation with ${detectives[state.detective].name}.</p>
      ${button("Start a new investigation", "new-game", "primary")}
      ${button("Keep my investigation", "close", "quiet")}`);
    return;
  }
  newGame();
}

function newGame() {
  if (overlay.open) overlay.close();
  state = {
    detective: selected,
    introDone: false,
    goalSeen: false,
    active: null,
    progress: Object.fromEntries(cases.map(file => [file.id, { found: [], statements: [], interviewed: [], exchanges: [], opened: false, solved: false }]))
  };
  line = 0;
  saveGame();
  show("intro");
}

function resume() {
  if (!state) return;
  if (!state.introDone) {
    line = 0;
    show("intro");
  } else if (state.active) {
    chooseCase(state.active);
  } else {
    show("board");
  }
}

function advance() {
  line++;
  if (line < detectives[state.detective].intro.length) {
    renderIntro();
    app.querySelector("[data-action=advance]").focus({ preventScroll: true });
  } else {
    state.introDone = true;
    saveGame();
    show("board");
  }
}

document.querySelector("#home").addEventListener("click", event => {
  event.preventDefault();
  show("title");
});

document.addEventListener("click", event => {
  const control = event.target.closest("[data-action]");
  if (!control) return;

  switch (control.dataset.action) {
    case "select":
      selected = control.dataset.id;
      renderTitle();
      app.querySelector(`[data-id="${selected}"]`).focus({ preventScroll: true });
      break;
    case "begin": begin(); break;
    case "new-game": newGame(); break;
    case "resume": resume(); break;
    case "advance": advance(); break;
    case "home": show("title"); break;
    case "board":
      state.active = null;
      saveGame();
      show("board");
      break;
    case "case": chooseCase(control.dataset.id); break;
    case "suspects": show("suspects"); break;
    case "talk": startInterview(control.dataset.id); break;
    case "interview-next": nextInterviewLine(); break;
    case "reply": chooseReply(Number(control.dataset.index)); break;
    case "ending-next":
      ending.stage = "choice";
      renderEnding();
      app.querySelector(".dialogue-text").focus({ preventScroll: true });
      break;
    case "ending-reply":
      ending.reply = current.ending.choices[Number(control.dataset.index)];
      ending.stage = "reply";
      renderEnding();
      app.querySelector(".dialogue-text").focus({ preventScroll: true });
      break;
    case "resolution": show("resolved"); break;
    case "map": show("map"); break;
    case "area":
      area = current.areas.find(zone => zone.id === control.dataset.id);
      show("scene");
      break;
    case "inspect": inspect(control.dataset.id); break;
    case "notebook": showNotebook(); break;
    case "book-case": renderNotebook(control.dataset.id); break;
    case "deduce": showDeduction(); break;
    case "close": closeOverlay(); break;
  }
});

overlay.addEventListener("close", () => {
  if (overlay.open) return;
  if (lastTrigger?.isConnected) lastTrigger.focus({ preventScroll: true });
  lastTrigger = null;
  suspendedDialog = null;
});

overlay.addEventListener("cancel", event => {
  if (!suspendedDialog) return;
  event.preventDefault();
  closeOverlay();
});

overlay.addEventListener("click", event => {
  if (event.target !== overlay) return;
  const box = overlay.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) {
    closeOverlay();
  }
});

overlay.addEventListener("change", event => {
  if (event.target.name !== "proof") return;
  const pins = event.target.form.querySelectorAll('[name="proof"]:checked').length;
  document.querySelector("#pinned-count").textContent = `${pins} / 3 clues pinned`;
});

overlay.addEventListener("submit", event => {
  if (event.target.id !== "deduction") return;
  event.preventDefault();
  const answers = new FormData(event.target);
  const suspect = answers.get("suspect");
  const place = answers.get("place");
  const proof = answers.getAll("proof");
  const feedback = document.querySelector("#feedback");

  if (suspect === null || place === null || proof.length !== current.proof.length) {
    feedback.textContent = "Choose a suspect, a hiding place, and three clues.";
  } else if (Number(suspect) !== current.answer) {
    feedback.textContent = current.suspectHint;
  } else if (Number(place) !== current.recovery.answer) {
    feedback.textContent = current.recovery.hint;
  } else if (!current.proof.every(group => group.some(id => proof.includes(id)))) {
    feedback.textContent = current.proofHint;
  } else {
    record().solved = true;
    saveGame();
    overlay.close();
    ending = { stage: "opening" };
    show("ending");
  }
});

render();
