import "./style.css";

const PET_NAME = "Nubble";
const FLOOR_OFFSET = () => Math.max(window.innerHeight * 0.12, 72);
const PET_WIDTH = () => Math.min(window.innerWidth * 0.42, 220);
const PET_HEIGHT = () => PET_WIDTH() * 1.15;

const app = document.querySelector("#app");

app.innerHTML = `
  <div class="stage" aria-hidden="true">
    <div class="desk"></div>
  </div>
  <header class="brand">
    <h1>Nu<span>bble</span></h1>
    <p>Tap for joy · drag to move · watch the hop</p>
  </header>
  <div class="pet-layer">
    <div
      class="pet is-idle"
      id="pet"
      role="img"
      aria-label="${PET_NAME}, a glossy vinyl desk pet. Tap or drag to play."
      tabindex="0"
    >
      <div class="pet-shadow"></div>
      <div class="pet-visual">
        <svg class="pet-svg" viewBox="0 0 200 230" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="bodyFill" cx="35%" cy="28%" r="70%">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="55%" stop-color="#fff8f2"/>
              <stop offset="100%" stop-color="#f3e6dc"/>
            </radialGradient>
            <radialGradient id="mintPatch" cx="50%" cy="40%" r="55%">
              <stop offset="0%" stop-color="#a8ead8"/>
              <stop offset="100%" stop-color="#7ed9c3" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="earFill" cx="40%" cy="30%" r="70%">
              <stop offset="0%" stop-color="#fffaf6"/>
              <stop offset="100%" stop-color="#ffd4cc"/>
            </radialGradient>
            <linearGradient id="glossGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ffffff" stop-opacity="0.85"/>
              <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
            </linearGradient>
          </defs>

          <!-- Ears -->
          <ellipse cx="62" cy="58" rx="24" ry="32" fill="url(#earFill)" stroke="#f0d8cf" stroke-width="2"/>
          <ellipse cx="138" cy="58" rx="24" ry="32" fill="url(#earFill)" stroke="#f0d8cf" stroke-width="2"/>
          <ellipse cx="62" cy="62" rx="11" ry="16" fill="#ffb3a8" opacity="0.75"/>
          <ellipse cx="138" cy="62" rx="11" ry="16" fill="#ffb3a8" opacity="0.75"/>

          <!-- Body -->
          <ellipse cx="100" cy="128" rx="72" ry="78" fill="url(#bodyFill)" stroke="#efd9cf" stroke-width="2.5"/>
          <ellipse cx="100" cy="128" rx="72" ry="78" fill="url(#mintPatch)" opacity="0.55"/>

          <!-- Belly -->
          <ellipse cx="100" cy="148" rx="38" ry="34" fill="#ffffff" opacity="0.72"/>

          <!-- Eyes -->
          <g class="eyes">
            <ellipse cx="74" cy="118" rx="11" ry="13" fill="#2a3a45"/>
            <ellipse cx="126" cy="118" rx="11" ry="13" fill="#2a3a45"/>
            <circle cx="70" cy="113" r="3.4" fill="#ffffff"/>
            <circle cx="122" cy="113" r="3.4" fill="#ffffff"/>
            <circle cx="77" cy="122" r="1.6" fill="#ffffff" opacity="0.7"/>
            <circle cx="129" cy="122" r="1.6" fill="#ffffff" opacity="0.7"/>
            <rect class="eye-lid" x="62" y="105" width="24" height="26" rx="12" fill="#fff8f2"/>
            <rect class="eye-lid" x="114" y="105" width="24" height="26" rx="12" fill="#fff8f2"/>
          </g>

          <!-- Blush -->
          <ellipse class="cheek" cx="54" cy="138" rx="12" ry="7" fill="#ff8b7a" opacity="0.45"/>
          <ellipse class="cheek" cx="146" cy="138" rx="12" ry="7" fill="#ff8b7a" opacity="0.45"/>

          <!-- Mouth -->
          <path d="M90 142 Q100 152 110 142" fill="none" stroke="#2a3a45" stroke-width="3" stroke-linecap="round"/>

          <!-- Soft nose -->
          <ellipse cx="100" cy="132" rx="5" ry="3.5" fill="#ff8b7a" opacity="0.85"/>

          <!-- Feet -->
          <ellipse cx="74" cy="196" rx="18" ry="12" fill="#fff8f2" stroke="#efd9cf" stroke-width="2"/>
          <ellipse cx="126" cy="196" rx="18" ry="12" fill="#fff8f2" stroke="#efd9cf" stroke-width="2"/>
          <ellipse cx="74" cy="198" rx="10" ry="5" fill="#ffd4cc" opacity="0.7"/>
          <ellipse cx="126" cy="198" rx="10" ry="5" fill="#ffd4cc" opacity="0.7"/>

          <!-- Gloss highlight -->
          <ellipse class="gloss" cx="78" cy="96" rx="22" ry="14" fill="url(#glossGrad)" transform="rotate(-18 78 96)"/>
          <ellipse class="gloss" cx="118" cy="88" rx="10" ry="6" fill="#ffffff" opacity="0.35"/>
        </svg>
        <div class="hearts" id="hearts"></div>
      </div>
    </div>
  </div>
  <button type="button" class="sound-toggle" id="soundToggle" aria-pressed="false" title="Sound is muted by default">
    Sound off
  </button>
`;

const pet = document.querySelector("#pet");
const hearts = document.querySelector("#hearts");
const soundToggle = document.querySelector("#soundToggle");

const state = {
  x: 0,
  y: 0,
  facing: 1,
  mode: "idle",
  dragging: false,
  dragOffsetX: 0,
  dragOffsetY: 0,
  soundOn: false,
  timers: [],
};

let audioCtx = null;

function ensureAudio() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  return audioCtx;
}

function playChirp(kind = "happy") {
  if (!state.soundOn) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume();

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.connect(gain);
  gain.connect(ctx.destination);

  if (kind === "happy") {
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.12);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.start(now);
    osc.stop(now + 0.24);
  } else if (kind === "sit") {
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.15);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.05, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
    osc.start(now);
    osc.stop(now + 0.22);
  } else {
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.08);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.04, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    osc.start(now);
    osc.stop(now + 0.14);
  }
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function placePet(x, y, animate = false) {
  const maxX = window.innerWidth - PET_WIDTH();
  const maxY = window.innerHeight - PET_HEIGHT() - 8;
  state.x = clamp(x, 0, maxX);
  state.y = clamp(y, 0, maxY);

  if (animate) {
    pet.style.transition = "left 420ms cubic-bezier(0.34, 1.2, 0.64, 1), bottom 420ms cubic-bezier(0.34, 1.2, 0.64, 1)";
  } else {
    pet.style.transition = "none";
  }

  pet.style.left = `${state.x}px`;
  pet.style.bottom = `${state.y}px`;
  pet.style.transform = `scaleX(${state.facing})`;
}

function setMode(mode) {
  pet.classList.remove("is-idle", "is-happy", "is-sitting", "is-hopping", "is-walking", "is-blinking", "is-dragging");
  state.mode = mode;
  if (mode) pet.classList.add(`is-${mode}`);
}

function clearTimers() {
  state.timers.forEach((id) => clearTimeout(id));
  state.timers = [];
}

function after(ms, fn) {
  const id = setTimeout(fn, ms);
  state.timers.push(id);
  return id;
}

function spawnHearts() {
  for (let i = 0; i < 3; i += 1) {
    const heart = document.createElement("span");
    heart.className = "heart pop";
    heart.style.left = `${42 + i * 12}%`;
    heart.style.animationDelay = `${i * 70}ms`;
    hearts.appendChild(heart);
    after(1000, () => heart.remove());
  }
}

function reactHappy() {
  if (state.dragging) return;
  clearTimers();
  setMode("happy");
  spawnHearts();
  playChirp("happy");
  after(540, () => {
    if (!state.dragging) setMode("idle");
  });
}

function reactSit() {
  if (state.dragging) return;
  clearTimers();
  setMode("sitting");
  playChirp("sit");
  after(1600, () => {
    if (!state.dragging && state.mode === "sitting") setMode("idle");
  });
}

function blink() {
  if (state.dragging || state.mode === "happy" || state.mode === "hopping") return;
  pet.classList.add("is-blinking");
  after(180, () => pet.classList.remove("is-blinking"));
}

function hopToward(targetX) {
  if (state.dragging) return;
  clearTimers();
  const delta = targetX - state.x;
  state.facing = delta >= 0 ? 1 : -1;
  setMode("hopping");
  playChirp("hop");
  placePet(targetX, FLOOR_OFFSET(), true);
  after(450, () => {
    if (!state.dragging) setMode("idle");
  });
}

function wander() {
  if (state.dragging || document.hidden) return;
  const floor = FLOOR_OFFSET();
  const maxX = window.innerWidth - PET_WIDTH();
  const nextX = clamp(state.x + (Math.random() * 160 - 80), 16, Math.max(16, maxX - 16));
  const shouldHop = Math.random() > 0.45;

  if (shouldHop) {
    hopToward(nextX);
  } else {
    clearTimers();
    state.facing = nextX >= state.x ? 1 : -1;
    setMode("walking");
    placePet(nextX, floor, true);
    after(500, () => {
      if (!state.dragging) setMode("idle");
    });
  }
}

function centerPet() {
  const x = (window.innerWidth - PET_WIDTH()) / 2;
  const y = FLOOR_OFFSET();
  placePet(x, y, false);
}

function pointerDown(event) {
  event.preventDefault();
  const point = event.touches ? event.touches[0] : event;
  state.dragging = true;
  clearTimers();
  setMode("dragging");
  pet.classList.add("is-dragging");

  const rect = pet.getBoundingClientRect();
  state.dragOffsetX = point.clientX - rect.left;
  state.dragOffsetY = point.clientY - rect.top;
  state.tapStart = { x: point.clientX, y: point.clientY, t: Date.now() };
}

function pointerMove(event) {
  if (!state.dragging) return;
  event.preventDefault();
  const point = event.touches ? event.touches[0] : event;
  const x = point.clientX - state.dragOffsetX;
  const bottom = window.innerHeight - (point.clientY - state.dragOffsetY) - PET_HEIGHT();
  placePet(x, bottom, false);
}

function pointerUp(event) {
  if (!state.dragging) return;
  state.dragging = false;
  pet.classList.remove("is-dragging");

  const point = event.changedTouches ? event.changedTouches[0] : event;
  const dx = Math.abs(point.clientX - state.tapStart.x);
  const dy = Math.abs(point.clientY - state.tapStart.y);
  const dt = Date.now() - state.tapStart.t;
  const wasTap = dx < 8 && dy < 8 && dt < 320;

  // Soft-snap toward floor when dropped near desk
  if (state.y < FLOOR_OFFSET() + 40) {
    placePet(state.x, FLOOR_OFFSET(), true);
  }

  if (wasTap) {
    const cycle = Math.floor(Math.random() * 3);
    if (cycle === 0) reactHappy();
    else if (cycle === 1) reactSit();
    else reactHappy();
  } else {
    setMode("idle");
  }
}

pet.addEventListener("mousedown", pointerDown);
pet.addEventListener("touchstart", pointerDown, { passive: false });
window.addEventListener("mousemove", pointerMove);
window.addEventListener("touchmove", pointerMove, { passive: false });
window.addEventListener("mouseup", pointerUp);
window.addEventListener("touchend", pointerUp);

pet.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    reactHappy();
  } else if (event.key === "s" || event.key === "S") {
    reactSit();
  } else if (event.key === "ArrowLeft") {
    hopToward(state.x - 70);
  } else if (event.key === "ArrowRight") {
    hopToward(state.x + 70);
  }
});

soundToggle.addEventListener("click", () => {
  state.soundOn = !state.soundOn;
  soundToggle.setAttribute("aria-pressed", String(state.soundOn));
  soundToggle.textContent = state.soundOn ? "Sound on" : "Sound off";
  if (state.soundOn) {
    ensureAudio();
    playChirp("hop");
  }
});

window.addEventListener("resize", () => {
  placePet(state.x, state.y, false);
});

centerPet();
setMode("idle");

// Autonomous life loop
setInterval(() => {
  if (document.hidden || state.dragging) return;
  if (Math.random() < 0.35) blink();
}, 2800);

setInterval(() => {
  if (document.hidden || state.dragging) return;
  if (state.mode === "idle" && Math.random() < 0.55) wander();
}, 5200);

// First hello bounce after a short beat
after(900, () => {
  if (!state.dragging) reactHappy();
});
