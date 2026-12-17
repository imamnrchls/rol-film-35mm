const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const invitationParams = new URLSearchParams(location.search);
const guest = invitationParams.get("to")?.trim().slice(0, 100);
const cover = document.querySelector("#cover");
const invitation = document.querySelector("#undangan");
const openInvitation = document.querySelector("#open-invitation");
const floatControls = document.querySelector("#float-controls");
const toast = document.querySelector("#toast");

if (guest) document.querySelector("#guest-name").textContent = guest;

/* ---------- Catalog preview names ---------- */
const coverTitle = cover.querySelector("#cover-title");
const nameSlots = Array.from(coverTitle.querySelectorAll("[data-couple-name]"), (label) => {
  const key = label.dataset.coupleName;
  const fullName = document.querySelector(`[data-couple-full-name="${key}"]`);
  return {
    defaultName: label.textContent,
    labels: document.querySelectorAll(`[data-couple-name="${key}"]`),
    initials: document.querySelectorAll(`[data-couple-initial="${key}"]`),
    fullName,
    defaultFullName: fullName.textContent,
  };
});

window.lkSampleNames = (first, second) => {
  const names = [first, second].map((value, index) => {
    const slot = nameSlots[index];
    const entered = String(value ?? "").trim().replace(/\s+/g, " ").normalize();
    const name = Array.from(entered).slice(0, 24).join("").trimEnd() || slot.defaultName;
    const initial = Array.from(name)[0].toLocaleUpperCase("id");
    slot.labels.forEach((label) => { label.textContent = name; });
    slot.initials.forEach((label) => { label.textContent = initial; });
    slot.fullName.textContent = name === slot.defaultName ? slot.defaultFullName : name;
    return name;
  });
  const [a, b] = names;
  document.querySelector("#hero-couple-name").textContent = `${a} dan ${b}`;
  document.querySelector("#couple-hashtag").textContent = `#${a}${b}35mm`.replace(/[^#\p{L}\p{M}\p{N}]/gu, "");
  document.title = `${a} & ${b} — Rol Film 35mm`;
  const longest = Math.max(...names.map((name) => Array.from(name).length));
  coverTitle.style.setProperty("--cover-name-scale", Math.max(.55, Math.min(1, 11 / longest)));
};

if (invitationParams.has("a") || invitationParams.has("b")) {
  window.lkSampleNames(invitationParams.get("a"), invitationParams.get("b"));
}

/* ---------- Toast ---------- */
let toastTimer;
function showToast(text) {
  toast.textContent = text;
  toast.classList.add("is-shown");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-shown"), 2400);
}

/* ---------- Authentic 35mm Film Soundscape (SLR ka-chk + film ratchet + 24Hz projector purr) ---------- */
function playFilmSoundscape({ full = true } = {}) {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  try {
    const ctx = new AudioContext();
    const t0 = ctx.currentTime + .005;
    const master = ctx.createGain();
    master.gain.value = .62;
    master.connect(ctx.destination);

    // Shared 0.6s white noise buffer
    const noiseLen = Math.floor(ctx.sampleRate * .6);
    const noiseBuf = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < noiseLen; i += 1) nd[i] = Math.random() * 2 - 1;

    const hit = (at, type, freq, Q, decay, level) => {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.setValueAtTime(freq, at);
      filter.Q.setValueAtTime(Q, at);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.linearRampToValueAtTime(level, at + .003);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + decay);
      src.connect(filter).connect(gain).connect(master);
      src.start(at);
      src.stop(at + decay + .02);
    };

    // 1. Two-part SLR mirror slap + shutter curtain ("ka-chk")
    hit(t0, "lowpass", 920, .7, .038, .32);
    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.type = "sine";
    thump.frequency.setValueAtTime(125, t0);
    thump.frequency.exponentialRampToValueAtTime(52, t0 + .042);
    thumpGain.gain.setValueAtTime(.09, t0);
    thumpGain.gain.exponentialRampToValueAtTime(.0001, t0 + .045);
    thump.connect(thumpGain).connect(master);
    thump.start(t0);
    thump.stop(t0 + .055);
    hit(t0 + .018, "bandpass", 3200, 1.2, .016, .2);

    if (!full) {
      window.setTimeout(() => ctx.close().catch(() => {}), 260);
      return;
    }

    // 2. Film-advance mechanical ratchet ticks + gentle friction swish (0.42s - 0.84s)
    for (let i = 0; i < 7; i += 1) {
      const jitter = (Math.random() - .5) * .01;
      const at = t0 + .42 + i * .056 + jitter;
      const level = .11 - i * .009;
      hit(at, "highpass", 2600, .9, .009, Math.max(.04, level));
    }
    const swish = ctx.createBufferSource();
    swish.buffer = noiseBuf;
    const swishFilter = ctx.createBiquadFilter();
    swishFilter.type = "lowpass";
    swishFilter.frequency.setValueAtTime(420, t0 + .42);
    swishFilter.frequency.linearRampToValueAtTime(1250, t0 + .82);
    const swishGain = ctx.createGain();
    swishGain.gain.setValueAtTime(.0001, t0 + .42);
    swishGain.gain.linearRampToValueAtTime(.034, t0 + .5);
    swishGain.gain.exponentialRampToValueAtTime(.0001, t0 + .86);
    swish.connect(swishFilter).connect(swishGain).connect(master);
    swish.start(t0 + .42);
    swish.stop(t0 + .88);

    // 3. Subtle 24Hz projector purr dissolving into piano (0.95s - 1.98s)
    const purr = ctx.createBufferSource();
    purr.buffer = noiseBuf;
    purr.loop = true;
    const purrFilter = ctx.createBiquadFilter();
    purrFilter.type = "lowpass";
    purrFilter.frequency.value = 500;
    const purrModGain = ctx.createGain();
    purrModGain.gain.setValueAtTime(.0001, t0 + .95);
    purrModGain.gain.linearRampToValueAtTime(.032, t0 + 1.2);
    purrModGain.gain.linearRampToValueAtTime(.0001, t0 + 1.98);
    const lfo = ctx.createOscillator();
    const lfoDepth = ctx.createGain();
    lfo.frequency.value = 24;
    lfoDepth.gain.value = .012;
    lfo.connect(lfoDepth).connect(purrModGain.gain);
    purr.connect(purrFilter).connect(purrModGain).connect(master);
    lfo.start(t0 + .95);
    purr.start(t0 + .95);
    lfo.stop(t0 + 2.02);
    purr.stop(t0 + 2.02);

    window.setTimeout(() => ctx.close().catch(() => {}), 2600);
  } catch {
    // Ignore audio context restriction
  }
}

/* ---------- Background music (Warm Analog Felt Piano + Optional Audio File) ---------- */
class AnalogPianoAmbient {
  constructor() {
    this.context = null;
    this.timer = null;
    this.stopTimer = null;
    this.step = 0;
    this.bars = [
      [146.83, 220.00, 293.66, 369.99, 440.00, 554.37, 440.00, 369.99],
      [123.47, 185.00, 246.94, 293.66, 369.99, 440.00, 369.99, 293.66],
      [98.00, 196.00, 246.94, 293.66, 369.99, 493.88, 369.99, 293.66],
      [110.00, 220.00, 277.18, 329.63, 369.99, 440.00, 329.63, 277.18],
    ];
    this.eighth = 60 / 64 / 2;
  }

  setup() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return false;
    const context = new AudioContext();
    this.context = context;

    this.master = context.createGain();
    this.master.gain.value = 0;

    const warmFilter = context.createBiquadFilter();
    warmFilter.type = "lowpass";
    warmFilter.frequency.value = 1120;
    warmFilter.Q.value = .45;

    const compressor = context.createDynamicsCompressor();
    compressor.threshold.value = -20;
    compressor.ratio.value = 2.5;

    this.bus = context.createGain();
    this.bus.connect(warmFilter).connect(this.master).connect(compressor).connect(context.destination);

    const reverb = context.createConvolver();
    const length = context.sampleRate * 2.8;
    const impulse = context.createBuffer(2, length, context.sampleRate);
    for (let ch = 0; ch < 2; ch += 1) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i += 1) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 2.7;
      }
    }
    reverb.buffer = impulse;
    const wet = context.createGain();
    wet.gain.value = .42;
    this.bus.connect(reverb).connect(wet).connect(this.master);
    return true;
  }

  pressKey(freq, time, velocity, decay) {
    const ctx = this.context;
    const body = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const env = ctx.createGain();
    const overEnv = ctx.createGain();

    body.type = "triangle";
    body.frequency.setValueAtTime(freq, time);
    body.detune.setValueAtTime((Math.random() - .5) * 5, time);

    overtone.type = "sine";
    overtone.frequency.setValueAtTime(freq * 2, time);

    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(velocity, time + .018);
    env.gain.exponentialRampToValueAtTime(.0001, time + decay);

    overEnv.gain.setValueAtTime(0, time);
    overEnv.gain.linearRampToValueAtTime(velocity * .2, time + .012);
    overEnv.gain.exponentialRampToValueAtTime(.0001, time + decay * .45);

    body.connect(env).connect(this.bus);
    overtone.connect(overEnv).connect(this.bus);

    body.start(time);
    overtone.start(time);
    body.stop(time + decay + .06);
    overtone.stop(time + decay * .5 + .06);
  }

  scheduleStep(time) {
    const bar = this.bars[Math.floor(this.step / 8) % this.bars.length];
    const index = this.step % 8;
    const freq = bar[index];
    const jitter = (Math.random() - .5) * .014;
    const vel = index === 0 ? .14 : .075 + Math.random() * .02;
    const decay = index === 0 ? 3.8 : 2.3;
    this.pressKey(freq, time + jitter, vel, decay);
    if (index === 4 && Math.random() < .65) {
      this.pressKey(bar[5] * 2, time + jitter + .02, .03, 2.5);
    }
    this.step += 1;
  }

  scheduler() {
    while (this.nextTime < this.context.currentTime + .4) {
      this.scheduleStep(this.nextTime);
      this.nextTime += this.eighth;
    }
  }

  async play({ delay = 0 } = {}) {
    if (!this.context && !this.setup()) return false;
    window.clearTimeout(this.stopTimer);
    await this.context.resume();
    const now = this.context.currentTime;
    const startAt = now + Math.max(0, delay);
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    if (delay > 0) this.master.gain.setValueAtTime(0, startAt);
    this.master.gain.linearRampToValueAtTime(.65, startAt + 1.8);
    if (!this.timer) {
      this.nextTime = startAt + .12;
      this.timer = window.setInterval(() => this.scheduler(), 100);
    }
    return true;
  }

  pause() {
    if (!this.context) return;
    const now = this.context.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0, now + .8);
    window.clearTimeout(this.stopTimer);
    this.stopTimer = window.setTimeout(() => {
      window.clearInterval(this.timer);
      this.timer = null;
      this.context.suspend();
    }, 900);
  }
}

class FileMusic {
  constructor(audio) {
    this.audio = audio;
    this.fadeTimer = null;
    this.delayTimer = null;
  }

  fade(target, done) {
    window.clearTimeout(this.delayTimer);
    window.clearInterval(this.fadeTimer);
    this.fadeTimer = window.setInterval(() => {
      const previous = this.audio.volume;
      const difference = target - previous;
      this.audio.volume = Math.abs(difference) <= .05 ? target : previous + Math.sign(difference) * .05;
      if (this.audio.volume === target || this.audio.volume === previous) {
        window.clearInterval(this.fadeTimer);
        done?.();
      }
    }, 60);
  }

  async play({ delay = 0 } = {}) {
    window.clearTimeout(this.delayTimer);
    this.audio.volume = 0;
    try {
      await this.audio.play();
    } catch {
      return false;
    }
    if (delay > 0) {
      this.delayTimer = window.setTimeout(() => this.fade(.7), delay * 1000);
    } else {
      this.fade(.7);
    }
    return true;
  }

  pause() {
    this.fade(0, () => this.audio.pause());
  }
}

const musicToggle = document.querySelector("#music-toggle");
const musicFile = document.querySelector("#bg-music");
let music = musicFile.getAttribute("src") ? new FileMusic(musicFile) : new AnalogPianoAmbient();
let musicPlaying = false;
let musicHeldByVisibility = false;

musicFile.addEventListener("error", () => {
  if (!(music instanceof FileMusic)) return;
  music = new AnalogPianoAmbient();
  if (musicPlaying) music.play();
});

async function setMusic(on, { announce = false, delay = 0 } = {}) {
  if (on) {
    const started = await music.play({ delay });
    musicPlaying = started;
  } else {
    music.pause();
    musicPlaying = false;
  }
  musicToggle.setAttribute("aria-pressed", String(musicPlaying));
  if (announce) showToast(musicPlaying ? "Musik latar diputar" : "Musik latar dijeda");
}

musicToggle.addEventListener("click", () => setMusic(!musicPlaying, { announce: true }));
document.addEventListener("visibilitychange", () => {
  if (document.hidden && musicPlaying) {
    musicHeldByVisibility = true;
    setMusic(false);
  } else if (!document.hidden && musicHeldByVisibility) {
    musicHeldByVisibility = false;
    setMusic(true);
  }
});

/* ---------- Opening the invitation ("Gulungan Pertama" — Arch Gate + 24fps Roll + Focus Pull) ---------- */
const veil = document.querySelector("#veil");
const veilRoom = veil.querySelector(".veil-room");
const veilRails = veil.querySelector(".veil-rails");
const veilRailL = veil.querySelector(".veil-rail-l");
const veilRailR = veil.querySelector(".veil-rail-r");
const veilGate = veil.querySelector(".veil-gate");
const veilReel = veil.querySelector(".veil-reel");
const veilFrameCover = veil.querySelector(".veil-frame-cover");
const veilFrameline = veil.querySelector(".veil-frameline");
const veilFrameHero = veil.querySelector(".veil-frame-hero");
const veilWeave = veil.querySelector(".veil-weave");
const veilHeroSoft = veil.querySelector(".veil-hero-soft");
const veilHeroSharp = veil.querySelector(".veil-hero-sharp");
const veilSlip = veil.querySelector(".veil-frameline-slip");
const veilHair = veil.querySelector(".veil-hair");
const veilFlicker = veil.querySelector(".veil-flicker");
const veilLeakL = veil.querySelector(".veil-leak-l");
const veilLeakR = veil.querySelector(".veil-leak-r");
const coverArch = document.querySelector(".cover-arch");
const hero = document.querySelector("#beranda");
const heroBgImg = hero.querySelector(".hero-bg");
const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
const random = (min, max) => min + Math.random() * (max - min);
let opening = false;

// Pre-decode hero image while guest views the cover so the rising frame is never blank.
if (heroBgImg && typeof heroBgImg.decode === "function") {
  const preDecode = () => heroBgImg.decode().catch(() => {});
  if ("requestIdleCallback" in window) window.requestIdleCallback(preDecode);
  else window.setTimeout(preDecode, 400);
}

function showInvitationContent() {
  invitation.hidden = false;
  floatControls.hidden = false;
  root.classList.remove("is-locked");
  cover.hidden = true;
}

function playHero() {
  hero.classList.add("is-playing");
}

async function playOpening() {
  opening = true;
  const anims = [];
  try {
    // Schedule soundscape & delayed piano fade-in immediately inside the user click gesture (iOS Safari safe)
    playFilmSoundscape({ full: true });
    setMusic(true, { delay: 1.3 });

    if (heroBgImg && typeof heroBgImg.decode === "function") {
      await Promise.race([heroBgImg.decode().catch(() => {}), wait(120)]);
    }

    const r = coverArch.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const radius = Math.min(r.width / 2, r.height / 2);
    const framelineH = 14;
    const rollDist = Math.round(r.bottom + framelineH);

    // Register veil layers to exact measured arch rect
    veilFrameCover.style.cssText = `top:${r.top}px;left:${r.left}px;width:${r.width}px;height:${r.height}px;`;
    veilFrameline.style.cssText = `top:${r.bottom}px;height:${framelineH}px;`;
    veilFrameHero.style.cssText = `top:${rollDist}px;height:${vh}px;`;
    veilRails.style.cssText = `top:${r.top}px;left:${r.left}px;width:${r.width}px;height:${r.height}px;`;
    veilHair.style.transform = `rotate(${random(-18, 18).toFixed(1)}deg)`;

    const startClip = `inset(${r.top.toFixed(1)}px ${(vw - r.right).toFixed(1)}px ${(vh - r.bottom).toFixed(1)}px ${r.left.toFixed(1)}px round ${radius.toFixed(1)}px ${radius.toFixed(1)}px 6px 6px)`;
    const endClip = "inset(0px 0px 0px 0px round 0px 0px 0px 0px)";
    veilGate.style.clipPath = startClip;

    cover.inert = true;
    root.classList.add("is-projecting");
    veil.hidden = false;
    veilGate.style.willChange = "clip-path, opacity";
    veilReel.style.willChange = "transform";

    // Beat 1 (0-120ms): subtle mechanical shutter-release nod on the arch
    anims.push(coverArch.animate([
      { transform: "scale(1)" },
      { transform: "scale(.986)", offset: .45 },
      { transform: "scale(1)" },
    ], { duration: 120, easing: "ease-out" }));

    // Beat 2 (110-420ms): warm Kodak amber-to-safelight-rose exposure bloom
    anims.push(veilLeakL.animate([
      { opacity: 0, transform: "translateY(-50%) scale(.72)" },
      { opacity: .58, transform: "translateY(-50%) translateX(8vmax) scale(1.06)", offset: .46 },
      { opacity: 0, transform: "translateY(-50%) translateX(14vmax) scale(1.18)" },
    ], { duration: 360, delay: 110, easing: "cubic-bezier(.22, 1, .36, 1)", fill: "both" }));

    // Cut on peak of bloom (230ms): pixel-identical arch gate appears seamlessly
    anims.push(veilGate.animate([
      { opacity: 0 },
      { opacity: 1 },
    ], { duration: 40, delay: 220, fill: "both" }));

    // Beat 3 (210-470ms): cinema house lights dim around the glowing arch
    anims.push(veilRoom.animate([
      { opacity: 0 },
      { opacity: 1 },
    ], { duration: 260, delay: 210, easing: "ease-out", fill: "both" }));

    // Beat 4 (390-900ms): sprocket rails appear + 24fps vertical film advance with claw-lock overshoot
    anims.push(veilRails.animate([
      { opacity: 0 },
      { opacity: 1, offset: .18 },
      { opacity: 1, offset: .76 },
      { opacity: 0 },
    ], { duration: 920, delay: 390, fill: "both" }));

    anims.push(veilReel.animate([
      { transform: "translate3d(0, 0, 0)" },
      { transform: `translate3d(0, ${-rollDist}px, 0)`, offset: .9, easing: "cubic-bezier(.7, 0, .2, 1)" },
      { transform: `translate3d(0, ${-rollDist - 5}px, 0)`, offset: .95 },
      { transform: `translate3d(0, ${-rollDist}px, 0)` },
    ], { duration: 490, delay: 420, easing: "steps(12, jump-end)", fill: "both" }));

    // Subtle ±0.8px film gate weave (image layer only, never text)
    anims.push(veilWeave.animate([
      { transform: "translate3d(0, 0, 0)" },
      { transform: "translate3d(.6px, -.7px, 0)" },
      { transform: "translate3d(-.5px, .8px, 0)" },
      { transform: "translate3d(.4px, .5px, 0)" },
      { transform: "translate3d(-.6px, -.5px, 0)" },
      { transform: "translate3d(0, 0, 0)" },
    ], { duration: 250, delay: 860, iterations: 3, easing: "steps(1, end)" }));

    // Beat 5 (940-1580ms): projector gate expands from arch to full screen, rails ride outward
    anims.push(veilGate.animate([
      { clipPath: startClip },
      { clipPath: endClip },
    ], { duration: 640, delay: 940, easing: "cubic-bezier(.65, 0, .25, 1)", fill: "both" }));

    const railShift = Math.max(vw * .38, 120);
    anims.push(veilRailL.animate([
      { transform: "translateX(0)" },
      { transform: `translateX(${-railShift.toFixed(0)}px)` },
    ], { duration: 540, delay: 940, easing: "cubic-bezier(.65, 0, .25, 1)", fill: "both" }));
    anims.push(veilRailR.animate([
      { transform: "translateX(0)" },
      { transform: `translateX(${railShift.toFixed(0)}px)` },
    ], { duration: 540, delay: 940, easing: "cubic-bezier(.65, 0, .25, 1)", fill: "both" }));

    // Subtle decaying 24Hz projector lamp flicker (<= 5% delta)
    anims.push(veilFlicker.animate([
      { opacity: 0 },
      { opacity: .05 },
      { opacity: .01 },
      { opacity: .045 },
      { opacity: 0 },
      { opacity: .03 },
      { opacity: 0 },
    ], { duration: 560, delay: 940, easing: "steps(1, end)", fill: "both" }));

    // Subliminal 2-frame (83ms) film hair & dust flash + faint frame-bar nudge
    anims.push(veilHair.animate([
      { opacity: 0 },
      { opacity: .42, offset: .02 },
      { opacity: .42, offset: .98 },
      { opacity: 0 },
    ], { duration: 84, delay: 1090, fill: "both" }));

    anims.push(veilSlip.animate([
      { opacity: 0, transform: "translateY(12px)" },
      { opacity: .32, transform: "translateY(-18px)", offset: .5 },
      { opacity: 0, transform: "translateY(-44px)" },
    ], { duration: 88, delay: 1360, easing: "steps(2, end)", fill: "both" }));

    // Beat 6 (1120-1660ms): rack-focus pull (static softened copy fades out -> crisp hero) + lens breath + warm right echo leak
    anims.push(veilHeroSoft.animate([
      { opacity: .92, transform: "scale(1.05)" },
      { opacity: 0, transform: "scale(1)" },
    ], { duration: 540, delay: 1120, easing: "cubic-bezier(.22, 1, .36, 1)", fill: "both" }));

    anims.push(veilHeroSharp.animate([
      { transform: "scale(1.04)" },
      { transform: "scale(1)" },
    ], { duration: 560, delay: 1120, easing: "cubic-bezier(.22, 1, .36, 1)", fill: "both" }));

    anims.push(veilLeakR.animate([
      { opacity: 0, transform: "translateY(-50%) scale(.75)" },
      { opacity: .28, transform: "translateY(-50%) translateX(-6vmax) scale(1)", offset: .45 },
      { opacity: 0, transform: "translateY(-50%) translateX(-10vmax) scale(1.1)" },
    ], { duration: 480, delay: 1180, easing: "ease-out", fill: "both" }));

    // Invisible cover -> hero swap while cinema room is fully dark
    await wait(480);
    if (invitation.hidden) {
      hero.classList.add("is-seamless");
      showInvitationContent();
      window.scrollTo({ top: 0, behavior: "instant" });
      invitation.focus({ preventScroll: true });
    }

    // Beat 7 (1660-1920ms): seamless pixel-matched fadeout of veil, then darkroom print-in of hero titles
    await wait(1180);
    playHero();
    const fadeOut = veil.animate([
      { opacity: 1 },
      { opacity: 0 },
    ], { duration: 240, easing: "ease-out", fill: "both" });
    anims.push(fadeOut);

    await Promise.race([
      Promise.all(anims.map((a) => a.finished.catch(() => {}))),
      wait(1200),
    ]);
  } catch (error) {
    console.warn("Animasi pembuka dilewati.", error);
    if (invitation.hidden) {
      showInvitationContent();
      playHero();
      invitation.focus({ preventScroll: true });
    }
  } finally {
    opening = false;
    root.classList.remove("is-projecting");
    anims.forEach((a) => a.cancel());
    veil.hidden = true;
    veilGate.style.clipPath = "";
    veilGate.style.willChange = "";
    veilReel.style.willChange = "";
    cover.inert = false;
    cover.classList.remove("is-leaving");
  }
}

function revealInvitation({ animate = false } = {}) {
  if (!animate || reduceMotion.matches) {
    if (animate) playFilmSoundscape({ full: false });
    showInvitationContent();
    playHero();
    if (animate) {
      setMusic(true);
      invitation.focus({ preventScroll: true });
    }
    return;
  }
  if (!opening) playOpening();
}

function invitationHashTarget() {
  const target = document.getElementById(location.hash.slice(1));
  return invitation.contains(target) ? target : null;
}

if (invitationHashTarget()) {
  revealInvitation();
} else {
  invitation.hidden = true;
  root.classList.add("is-locked");
}

openInvitation.addEventListener("click", (event) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (opening) return;
  window.scrollTo({ top: 0, behavior: "instant" });
  revealInvitation({ animate: true });
});

window.addEventListener("hashchange", () => {
  const target = invitationHashTarget();
  if (invitation.hidden && target) {
    revealInvitation();
    target.scrollIntoView();
  }
});

/* ---------- Ambient warm dust motes ---------- */
const dustLayer = document.querySelector("#dust-layer");
const dustToggle = document.querySelector("#dust-toggle");
const dustPreferenceKey = "rol-film-35mm:dust";

function buildDust() {
  if (reduceMotion.matches) return;
  const total = window.innerWidth < 700 ? 8 : 14;
  const fragment = document.createDocumentFragment();
  for (let index = 0; index < total; index += 1) {
    const mote = document.createElement("span");
    mote.className = "dust-mote";
    mote.style.cssText = [
      `--x:${random(4, 94).toFixed(1)}vw`,
      `--y:${random(6, 92).toFixed(1)}vh`,
      `--size:${random(4, 9).toFixed(0)}px`,
      `--dx:${random(-28, 28).toFixed(0)}px`,
      `--dy:${random(-32, 24).toFixed(0)}px`,
      `--dur:${random(5, 11).toFixed(1)}s`,
      `--delay:${(-random(0, 8)).toFixed(1)}s`,
      `--o:${random(.22, .52).toFixed(2)}`,
    ].join(";");
    fragment.append(mote);
  }
  dustLayer.replaceChildren(fragment);
}

function setDust(on, { save = false } = {}) {
  dustLayer.classList.toggle("is-off", !on);
  dustToggle.setAttribute("aria-pressed", String(on));
  if (save) {
    try { localStorage.setItem(dustPreferenceKey, on ? "on" : "off"); } catch { /* optional */ }
    showToast(on ? "Animasi debu cahaya dinyalakan" : "Animasi debu cahaya dimatikan");
  }
}

buildDust();
let dustOn = !reduceMotion.matches;
try { if (localStorage.getItem(dustPreferenceKey) === "off") dustOn = false; } catch { /* optional */ }
setDust(dustOn);
if (reduceMotion.matches) dustToggle.hidden = true;
dustToggle.addEventListener("click", () => setDust(dustLayer.classList.contains("is-off"), { save: true }));

/* ---------- Reveal on scroll ---------- */
const revealItems = document.querySelectorAll("[data-reveal]");
if (reduceMotion.matches || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  revealItems.forEach((item) => revealObserver.observe(item));
}

/* ---------- Scroll effects: parallax, back to top ---------- */
const toTop = document.querySelector("#to-top");
const parallaxItems = [...document.querySelectorAll("[data-parallax]")];
let scrollQueued = false;

function updateOnScroll() {
  scrollQueued = false;
  if (invitation.hidden) return;
  toTop.classList.toggle("is-shown", window.scrollY > window.innerHeight * .8);

  if (reduceMotion.matches) return;
  parallaxItems.forEach((item) => {
    const rect = item.parentElement.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * -.1;
    item.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) scale(1.16)`;
  });
}

function queueScrollUpdate() {
  if (scrollQueued) return;
  scrollQueued = true;
  window.requestAnimationFrame(updateOnScroll);
}

window.addEventListener("scroll", queueScrollUpdate, { passive: true });
window.addEventListener("resize", queueScrollUpdate);
invitation.addEventListener("focus", queueScrollUpdate);
queueScrollUpdate();

/* ---------- Button ripple ---------- */
document.addEventListener("pointerdown", (event) => {
  const button = event.target.closest(".button, .float-btn");
  if (!button || reduceMotion.matches) return;
  const rect = button.getBoundingClientRect();
  const ripple = document.createElement("span");
  ripple.className = "ripple";
  ripple.setAttribute("aria-hidden", "true");
  ripple.style.left = `${event.clientX - rect.left}px`;
  ripple.style.top = `${event.clientY - rect.top}px`;
  button.append(ripple);
  ripple.addEventListener("animationend", () => ripple.remove());
});

/* ---------- Prewedding Light-Table slider & lightbox ---------- */
const slider = document.querySelector("#prewedding-slider");
const slides = [...slider.querySelectorAll(".slide")];
const sliderStage = slider.querySelector(".slider-stage");
const sliderCaption = slider.querySelector(".slider-caption");
const sliderIndex = document.querySelector("#slider-index");
const sliderTitle = document.querySelector("#slider-title");
const sliderNote = document.querySelector("#slider-note");
const sliderThumbs = document.querySelector("#slider-thumbs");
const autoplayButton = document.querySelector("#slider-autoplay");
const autoplayInterval = 5000;
const pad = (value) => String(value).padStart(2, "0");
let current = 0;
let autoplayTimer;
let autoplayOn = !reduceMotion.matches;
let hoverPaused = false;

document.querySelector("#slider-total").textContent = pad(slides.length);
slider.style.setProperty("--interval", `${autoplayInterval}ms`);

const thumbs = slides.map((slide, index) => {
  const thumb = document.createElement("button");
  thumb.type = "button";
  thumb.className = "slider-thumb";
  thumb.setAttribute("aria-label", `Tampilkan foto ${index + 1}: ${slide.dataset.caption}`);
  const image = document.createElement("img");
  image.src = slide.querySelector("img").src;
  image.alt = "";
  image.loading = "lazy";
  const progress = document.createElement("span");
  progress.className = "thumb-progress";
  thumb.append(image, progress);
  thumb.addEventListener("click", () => goTo(index, { user: true }));
  sliderThumbs.append(thumb);
  return thumb;
});

function restartAnimation(element, className) {
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
}

function goTo(index, { user = false } = {}) {
  const total = slides.length;
  const previous = current;
  current = (index + total) % total;
  slides.forEach((slide, slideIndex) => {
    let offset = slideIndex - current;
    if (offset > total / 2) offset -= total;
    if (offset < -total / 2) offset += total;
    const abs = Math.abs(offset);
    slide.style.setProperty("--offset", offset);
    slide.style.setProperty("--abs", Math.min(abs, 3));
    slide.classList.toggle("is-active", offset === 0);
    slide.classList.toggle("is-far", abs > 2);
    slide.setAttribute("aria-label", `${slideIndex + 1} dari ${total}: ${slide.dataset.caption}`);
    slide.tabIndex = offset === 0 ? 0 : -1;
    if (offset === 0) slide.removeAttribute("aria-hidden");
    else slide.setAttribute("aria-hidden", "true");
  });
  thumbs.forEach((thumb, thumbIndex) => thumb.setAttribute("aria-current", String(thumbIndex === current)));
  const slide = slides[current];
  sliderIndex.textContent = pad(current + 1);
  sliderTitle.textContent = slide.dataset.caption;
  sliderNote.textContent = slide.dataset.note || "";
  if (previous !== current) restartAnimation(sliderCaption, "is-changing");
  if (user) restartAutoplay();
}

function stopAutoplay() {
  window.clearInterval(autoplayTimer);
  autoplayTimer = null;
  slider.classList.remove("is-playing");
}

function restartAutoplay() {
  stopAutoplay();
  if (!autoplayOn || hoverPaused) return;
  thumbs.forEach((thumb) => restartAnimation(thumb.querySelector(".thumb-progress"), "thumb-progress"));
  slider.classList.add("is-playing");
  autoplayTimer = window.setInterval(() => goTo(current + 1), autoplayInterval);
}

function setAutoplay(on) {
  autoplayOn = on;
  autoplayButton.setAttribute("aria-pressed", String(on));
  autoplayButton.querySelector(".btn-label").textContent = on ? "Jeda tayangan" : "Putar tayangan";
  sliderCaption.setAttribute("aria-live", on ? "off" : "polite");
  restartAutoplay();
}

document.querySelector("#slider-prev").addEventListener("click", () => goTo(current - 1, { user: true }));
document.querySelector("#slider-next").addEventListener("click", () => goTo(current + 1, { user: true }));
autoplayButton.addEventListener("click", () => setAutoplay(!autoplayOn));
slider.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") { hoverPaused = true; stopAutoplay(); } });
slider.addEventListener("pointerleave", (event) => { if (event.pointerType === "mouse") { hoverPaused = false; restartAutoplay(); } });
slider.addEventListener("focusin", () => { hoverPaused = true; stopAutoplay(); });
slider.addEventListener("focusout", (event) => { if (!slider.contains(event.relatedTarget)) { hoverPaused = false; restartAutoplay(); } });
slider.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  goTo(current + (event.key === "ArrowLeft" ? -1 : 1), { user: true });
  slides[current].focus({ preventScroll: true });
});

let dragStart = null;
let dragMoved = false;
sliderStage.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;
  dragStart = event.clientX;
  dragMoved = false;
});
window.addEventListener("pointermove", (event) => {
  if (dragStart === null) return;
  if (Math.abs(event.clientX - dragStart) > 8) {
    dragMoved = true;
    slider.classList.add("is-dragging");
  }
});
window.addEventListener("pointerup", (event) => {
  if (dragStart === null) return;
  const delta = event.clientX - dragStart;
  dragStart = null;
  slider.classList.remove("is-dragging");
  if (Math.abs(delta) > 45) goTo(current + (delta < 0 ? 1 : -1), { user: true });
});

const galleryDialog = document.querySelector("#gallery-dialog");
const galleryImage = document.querySelector("#gallery-image");
const galleryCaption = document.querySelector("#gallery-caption");
const galleryCounter = document.querySelector("#gallery-counter");
let galleryIndex = 0;

function showGalleryPrint(index) {
  galleryIndex = (index + slides.length) % slides.length;
  const slide = slides[galleryIndex];
  galleryImage.src = slide.href;
  galleryImage.alt = slide.querySelector("img").alt;
  galleryCaption.textContent = slide.dataset.caption;
  galleryCounter.textContent = `FRAME ${pad(galleryIndex + 1)} / ${pad(slides.length)}`;
  restartAnimation(galleryImage, "is-switching");
}

slides.forEach((slide, index) => {
  slide.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (dragMoved) { dragMoved = false; return; }
    if (index !== current) { goTo(index, { user: true }); return; }
    if (typeof galleryDialog.showModal !== "function") { window.open(slide.href, "_blank", "noopener"); return; }
    stopAutoplay();
    showGalleryPrint(index);
    galleryDialog.showModal();
  });
  slide.setAttribute("aria-haspopup", "dialog");
  slide.draggable = false;
});

document.querySelector("#gallery-prev").addEventListener("click", () => showGalleryPrint(galleryIndex - 1));
document.querySelector("#gallery-next").addEventListener("click", () => showGalleryPrint(galleryIndex + 1));
galleryDialog.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  showGalleryPrint(galleryIndex + (event.key === "ArrowLeft" ? -1 : 1));
});
galleryDialog.addEventListener("click", (event) => {
  if (event.target === galleryDialog) galleryDialog.close();
});
galleryDialog.addEventListener("close", () => {
  goTo(galleryIndex);
  slides[current].focus({ preventScroll: true });
  restartAutoplay();
});

goTo(0);
if ("IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !invitation.hidden) restartAutoplay();
    else stopAutoplay();
  }, { threshold: .35 }).observe(slider);
}
setAutoplay(autoplayOn);

/* ---------- Countdown ---------- */
const wedding = Date.parse(document.querySelector("#akad-time").dateTime);
const countdown = document.querySelector("#countdown");
const countdownEnded = document.querySelector("#countdown-ended");
const units = ["days", "hours", "minutes", "seconds"].map((id) => document.getElementById(id));

function updateCountdown() {
  const remaining = Math.max(0, Math.ceil((wedding - Date.now()) / 1000));
  if (!remaining) {
    countdown.hidden = true;
    countdownEnded.hidden = false;
    return;
  }

  countdown.hidden = false;
  const values = [
    Math.floor(remaining / 86400),
    Math.floor(remaining / 3600) % 24,
    Math.floor(remaining / 60) % 60,
    remaining % 60,
  ];

  units.forEach((unit, index) => {
    const text = String(values[index]).padStart(2, "0");
    if (unit.textContent === text) return;
    unit.textContent = text;
    if (!reduceMotion.matches) restartAnimation(unit, "tick");
  });
  window.setTimeout(updateCountdown, Math.max(20, (wedding - Date.now()) % 1000 + 15));
}

if (Number.isFinite(wedding)) updateCountdown();

/* ---------- Copy gift details ---------- */
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.cssText = "position:fixed;opacity:0;pointer-events:none";
    document.body.append(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand("copy"); } catch { copied = false; }
    field.remove();
    return copied;
  }
}

document.querySelectorAll("[data-copy]").forEach((button) => {
  const label = button.querySelector(".btn-label");
  const icon = button.querySelector("use");
  const original = label.textContent;
  let resetTimer;
  button.addEventListener("click", async () => {
    const copied = await copyText(button.dataset.copy);
    window.clearTimeout(resetTimer);
    if (copied) {
      button.classList.add("is-copied");
      label.textContent = "Tersalin";
      icon.setAttribute("href", "#i-check");
      showToast(`${button.dataset.copyLabel} berhasil disalin`);
    } else {
      showToast(`Salin manual: ${button.dataset.copy}`);
    }
    resetTimer = window.setTimeout(() => {
      button.classList.remove("is-copied");
      label.textContent = original;
      icon.setAttribute("href", "#i-copy");
    }, 2400);
  });
});

/* ---------- RSVP, Guestbook & Kartu Tamu 35mm ---------- */
const form = document.querySelector("#rsvp-form");
const nameInput = document.querySelector("#rsvp-name");
const attendance = form.elements.namedItem("attendance");
const countGroup = document.querySelector("#guest-count");
const count = document.querySelector("#count");
const message = document.querySelector("#message");
const messageCount = document.querySelector("#message-count");
const status = document.querySelector("#rsvp-status");
const submitButton = form.querySelector(".submit-button");
const submitLabel = submitButton.querySelector(".btn-label");
const guestWishes = document.querySelector("#guest-wishes");
const emptyWishes = document.querySelector("#wishes-empty");
const wishesCount = document.querySelector("#wishes-count");
const filmClaim = document.querySelector("#film-claim");
const passGuest = document.querySelector("#pass-guest");
const passMeta = document.querySelector("#pass-meta");
const passCode = document.querySelector("#pass-code");
const passQr = document.querySelector("#pass-qr");
const storagePrefix = "rol-film-35mm-nadia-raka:rsvp:";
const storageKey = storagePrefix + (guest?.toLocaleLowerCase("id-ID") ?? "");

function renderQrGraphic(seedText) {
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const rects = [];
  const finder = (ox, oy) => {
    for (let y = 0; y < 7; y += 1) {
      for (let x = 0; x < 7; x += 1) {
        const edge = x === 0 || x === 6 || y === 0 || y === 6;
        const center = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        if (edge || center) rects.push(`<rect x="${ox + x}" y="${oy + y}" width="1" height="1" fill="#191715"/>`);
      }
    }
  };
  finder(0, 0);
  finder(14, 0);
  finder(0, 14);

  for (let y = 0; y < 21; y += 1) {
    for (let x = 0; x < 21; x += 1) {
      const inFinder = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
      if (inFinder) continue;
      hash = Math.imul(hash ^ (x * 31 + y * 17), 16777619) >>> 0;
      if ((hash & 3) === 0 || (hash & 7) === 1) {
        rects.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="#191715"/>`);
      }
    }
  }
  passQr.innerHTML = rects.join("");
  return `EXP ${String(hash % 900 + 100)}`;
}

function updateFilmClaim(response) {
  if (!response || response.attendance !== "yes") {
    filmClaim.hidden = true;
    return;
  }
  passGuest.textContent = response.name;
  passMeta.textContent = `Sabtu, 24 Juli 2027 · ${response.count === "2" ? "2 Tamu" : "1 Tamu"}`;
  passCode.textContent = renderQrGraphic(`${response.name}:${response.count}:20270724`);
  filmClaim.hidden = false;
}

function renderGuestWishes(highlightKey) {
  let keys;
  try {
    keys = Object.keys(localStorage).filter((key) => key.startsWith(storagePrefix));
  } catch {
    return;
  }

  const wishes = keys.flatMap((key) => {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (typeof saved?.message === "string" && saved.message.trim() && typeof saved.name === "string") {
        return [{ ...saved, key }];
      }
    } catch {
      // Ignore malformed entry
    }
    return [];
  }).sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));

  guestWishes.replaceChildren(...wishes.map((wish) => {
    const item = document.createElement("li");
    const avatar = document.createElement("span");
    const body = document.createElement("div");
    const heading = document.createElement("div");
    const author = document.createElement("strong");
    const tag = document.createElement("span");
    const text = document.createElement("p");
    if (wish.key === highlightKey) item.className = "is-new";
    avatar.className = "avatar";
    avatar.setAttribute("aria-hidden", "true");
    const [initial] = wish.name.trim();
    avatar.textContent = initial?.toLocaleUpperCase("id-ID") || "·";
    heading.className = "wish-heading";
    author.textContent = wish.name;
    tag.textContent = wish.attendance === "no" ? "Berhalangan" : "Hadir";
    tag.className = wish.attendance === "no" ? "tag tag-no" : "tag";
    text.textContent = wish.message;
    heading.append(author, tag);
    body.append(heading, text);
    item.append(avatar, body);
    return item;
  }));
  emptyWishes.hidden = wishes.length > 0;
  wishesCount.textContent = `${wishes.length} Ucapan`;
  if (wishes.length) guestWishes.tabIndex = 0;
  else guestWishes.removeAttribute("tabindex");
  if (highlightKey) guestWishes.scrollTop = 0;
}

function updateCountField() {
  const absent = attendance.value === "no";
  countGroup.hidden = absent;
  count.disabled = absent;
}

function updateMessageCount() {
  messageCount.textContent = `${message.value.length}/${message.maxLength}`;
  messageCount.classList.toggle("is-near", message.value.length > message.maxLength * .9);
}

nameInput.value = guest || "";
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved && ["yes", "no"].includes(saved.attendance)) {
    nameInput.value = saved.name;
    attendance.value = saved.attendance;
    count.value = saved.count === "2" ? "2" : "1";
    message.value = saved.message;
    status.textContent = "Konfirmasi sebelumnya tersimpan di browser ini.";
    submitLabel.textContent = "Perbarui Konfirmasi";
    updateFilmClaim(saved);
  }
} catch {
  // Optional storage
}

updateCountField();
updateMessageCount();
renderGuestWishes();
form.hidden = false;
form.addEventListener("change", (event) => {
  if (event.target.name === "attendance") updateCountField();
});
message.addEventListener("input", updateMessageCount);
nameInput.addEventListener("input", () => nameInput.setCustomValidity(""));

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();
  if (!name) {
    nameInput.setCustomValidity("Masukkan nama tamu.");
    nameInput.reportValidity();
    return;
  }

  const response = {
    name,
    attendance: attendance.value,
    count: count.disabled ? "0" : count.value,
    message: message.value.trim(),
    updatedAt: Date.now(),
  };

  submitButton.classList.remove("is-saved");
  submitButton.classList.add("is-saving");
  submitLabel.textContent = "Menyimpan";

  window.setTimeout(() => {
    submitButton.classList.remove("is-saving");
    try {
      localStorage.setItem(storageKey, JSON.stringify(response));
      submitButton.classList.add("is-saved");
      submitLabel.textContent = "Tersimpan";
      status.textContent = `Terima kasih, ${name}. Konfirmasi Anda tersimpan di browser ini.`;
      renderGuestWishes(storageKey);
      updateFilmClaim(response);
      showToast("Terima kasih atas konfirmasi dan doa Anda");
    } catch {
      submitLabel.textContent = "Kirim Konfirmasi";
      status.textContent = "Browser ini tidak dapat menyimpan konfirmasi.";
    }
    restartAnimation(status, "is-fresh");
    window.setTimeout(() => {
      submitButton.classList.remove("is-saved");
      submitLabel.textContent = "Perbarui Konfirmasi";
    }, 2600);
  }, reduceMotion.matches ? 0 : 550);
});
