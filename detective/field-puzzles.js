const fieldPuzzles = {
  star: {
    title: "Match the silver star",
    prompt: "Turn the catalog tracing until its nick lines up with the one behind the glass.",
    render: starPuzzle
  },
  tune: {
    title: "Catch the missing cue",
    prompt: "Play the tune from upstairs, then tap the same notes.",
    render: tunePuzzle
  }
};

let fieldAudio;

function starPuzzle(element, complete) {
  const directions = ["up", "right", "down", "left"];
  const target = 3;
  let turn = 0;
  element.innerHTML = `
    <div class="match-pair">
      <div class="match-sample">
        <div class="star-dial dial-glass" role="img" aria-label="Star behind the glass, with its nicked point facing left">
          <div class="star-tracing" style="--turn:270deg"></div>
        </div>
        <span>Behind the glass</span>
      </div>
      <div class="match-sample">
        <div class="star-dial dial-paper" role="img" aria-label="Catalog tracing, with its nicked point facing up">
          <div class="star-tracing"></div>
        </div>
        <span>Catalog tracing</span>
      </div>
    </div>
    <p class="puzzle-message" role="status"></p>
    <div class="puzzle-controls">
      <button type="button" class="button" data-puzzle="turn">Turn tracing ↻</button>
      <button type="button" class="button primary" data-puzzle="check">Check match</button>
    </div>`;

  const tracing = element.querySelector(".dial-paper .star-tracing");
  const dial = element.querySelector(".dial-paper");
  const status = element.querySelector(".puzzle-message");
  element.querySelector('[data-puzzle="turn"]').addEventListener("click", () => {
    turn++;
    const direction = directions[turn % directions.length];
    tracing.style.setProperty("--turn", `${turn * 90}deg`);
    dial.setAttribute("aria-label", `Catalog tracing, with its nicked point facing ${direction}`);
    status.textContent = `The tracing’s nick points ${direction}.`;
  });
  element.querySelector('[data-puzzle="check"]').addEventListener("click", () => {
    if (turn % directions.length === target) {
      complete();
    } else {
      status.textContent = "The nicks don’t line up. Look at the left point behind the glass.";
    }
  });
}

function tunePuzzle(element, complete) {
  const notes = [
    { name: "Low", glyph: "●", frequency: 440 },
    { name: "Middle", glyph: "◆", frequency: 523 },
    { name: "High", glyph: "▲", frequency: 659 }
  ];
  const tune = [0, 2, 1, 2, 2];
  let attempt = [];
  let heard = false;
  let playing = false;
  let audio;

  element.innerHTML = `
    <div class="tune-player">
      <div class="tune-preview" aria-hidden="true">${tune.map(() => "<span>·</span>").join("")}</div>
      <div class="puzzle-controls">
        <button type="button" class="button" data-puzzle="play">▷ Play tune</button>
        <button type="button" class="button quiet" data-puzzle="show">Show notes</button>
      </div>
    </div>
    <div class="tune-pads" role="group" aria-label="Play back the melody">
      ${notes.map((note, index) => `
        <button type="button" class="tune-pad" data-note="${index}" disabled>
          <span aria-hidden="true">${note.glyph}</span>${note.name}
        </button>`).join("")}
    </div>
    <div class="tune-attempt" role="status" aria-label="Your notes"></div>
    <p class="puzzle-message" role="status"></p>`;

  const pads = [...element.querySelectorAll(".tune-pad")];
  const preview = [...element.querySelectorAll(".tune-preview span")];
  const attemptDisplay = element.querySelector(".tune-attempt");
  const status = element.querySelector(".puzzle-message");
  const playButton = element.querySelector('[data-puzzle="play"]');
  const showButton = element.querySelector('[data-puzzle="show"]');

  function sound(index) {
    if (!audio || audio.state !== "running") return;
    const oscillator = audio.createOscillator();
    const volume = audio.createGain();
    const start = audio.currentTime;
    oscillator.type = "sine";
    oscillator.frequency.value = notes[index].frequency;
    volume.gain.setValueAtTime(.001, start);
    volume.gain.exponentialRampToValueAtTime(.10, start + .02);
    volume.gain.exponentialRampToValueAtTime(.001, start + .24);
    oscillator.connect(volume);
    volume.connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + .25);
    oscillator.addEventListener("ended", () => { oscillator.disconnect(); volume.disconnect(); }, { once: true });
  }

  function updateControls() {
    for (const pad of pads) pad.disabled = playing || !heard;
    playButton.disabled = playing;
    showButton.disabled = playing;
  }

  function paintAttempt() {
    attemptDisplay.innerHTML = tune.map((_, index) => {
      const note = notes[attempt[index]];
      return `<span aria-label="${note?.name ?? "Empty"}">${note?.glyph ?? "·"}</span>`;
    }).join("");
  }

  function clearAttempt() {
    attempt = [];
    paintAttempt();
  }

  async function playTune() {
    const AudioPlayer = window.AudioContext || window.webkitAudioContext;
    if (!audio && AudioPlayer) {
      try {
        fieldAudio ??= new AudioPlayer();
        audio = fieldAudio;
      } catch { /* The light pattern also works without audio. */ }
    }
    if (audio?.state === "suspended") audio.resume().catch(() => {});
    playing = true;
    clearAttempt();
    for (const slot of preview) slot.textContent = "·";
    updateControls();
    status.textContent = "Watch the lights or listen.";
    try {
      for (const [step, index] of tune.entries()) {
        if (!element.closest("dialog")?.open) break;
        pads[index].classList.add("note-lit");
        preview[step].textContent = notes[index].glyph;
        sound(index);
        await new Promise(resolve => setTimeout(resolve, 400));
        pads[index].classList.remove("note-lit");
        preview[step].textContent = "·";
        await new Promise(resolve => setTimeout(resolve, 120));
      }
    } finally {
      heard = true;
      playing = false;
      updateControls();
      status.textContent = "Your turn.";
    }
  }

  playButton.addEventListener("click", playTune);
  showButton.addEventListener("click", () => {
    for (const [step, index] of tune.entries()) preview[step].textContent = notes[index].glyph;
    heard = true;
    clearAttempt();
    updateControls();
    status.textContent = tune.map(index => notes[index].name).join(" → ");
  });
  for (const [index, pad] of pads.entries()) {
    pad.addEventListener("click", () => {
      sound(index);
      if (index !== tune[attempt.length]) {
        clearAttempt();
        status.textContent = "That note is out of order. Try again from the start.";
        return;
      }
      attempt.push(index);
      paintAttempt();
      if (attempt.length === tune.length) {
        complete();
      } else {
        status.textContent = "";
      }
    });
  }
  paintAttempt();
}
