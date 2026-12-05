// Дата начала отношений. Поправь, если нужно: полгода наступит ровно в этот день.
const RELATIONSHIP_START = new Date(2026, 5, 6);

const DAY = 86400000;
const daysTogether = Math.floor((Date.now() - RELATIONSHIP_START.getTime()) / DAY) + 1;

const REASONS = [
  "за твой смех — он ещё долго звучит у меня в голове после звонка",
  "за то, что с тобой даже плохой день становится терпимым",
  "за то, как ты умеешь слушать — и я рядом с тобой учусь говорить",
  "за наши глупые шутки, которые понимаем только мы двое",
  "за то, что ты без всяких причин делаешь меня лучше",
  "за то, что ты — это ты, такой больше нет"
];

const STEPS = ["step-1", "step-2", "step-3", "step-4", "step-5"];
const DOT_MAP = { "step-1": 0, "step-2": 1, "step-3": 2, "step-4": 3, "step-5": 4 };

/* ---------- starfield ---------- */
const canvas = document.getElementById("stars");
const ctx = canvas.getContext("2d");
let stars = [];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function resizeCanvas() {
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
}
function initStars() {
  const count = Math.min(140, Math.floor((canvas.width * canvas.height) / 7000));
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.4 + 0.4,
    phase: Math.random() * Math.PI * 2,
    speed: Math.random() * 0.02 + 0.005
  }));
}
function drawStars(t) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const s of stars) {
    const alpha = 0.35 + 0.65 * Math.abs(Math.sin(s.phase + t * s.speed * 60));
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(220,240,255,${alpha.toFixed(2)})`;
    ctx.fill();
  }
}
resizeCanvas();
initStars();
if (reduceMotion) {
  drawStars(0);
} else {
  let raf;
  const loop = (t) => { drawStars(t / 1000); raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop);
  window.addEventListener("resize", () => {
    resizeCanvas();
    initStars();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
  });
}

/* ---------- step navigation ---------- */
const progress = document.getElementById("progress");
const shooting = document.getElementById("shooting");
function go(stepId) {
  document.querySelectorAll(".step").forEach((s) => (s.hidden = true));
  document.getElementById(stepId).hidden = false;
  progress.hidden = false;
  shooting.hidden = stepId !== "step-1";
  document.querySelectorAll(".dot").forEach((d) => {
    d.classList.toggle("on", d.dataset.step === String(DOT_MAP[stepId]));
  });
  if (stepId === "step-2") countUpSix();
  if (stepId === "step-3") resetConstellation();
  if (stepId === "step-5") spawnHearts();
}
document.querySelectorAll(".next").forEach((btn) => {
  btn.addEventListener("click", () => go(btn.dataset.to));
});

/* ---------- envelope ---------- */
const envelope = document.getElementById("envelope");
const openBtn = document.getElementById("openBtn");
const skipBtn = document.getElementById("skipBtn");
openBtn.addEventListener("click", () => {
  envelope.classList.add("open");
  openBtn.hidden = true;
  skipBtn.hidden = false;
  setTimeout(() => go("step-1"), 1300);
});
skipBtn.addEventListener("click", () => go("step-1"));

/* ---------- big 6 count-up ---------- */
const big6 = document.getElementById("big6");
let sixCounted = false;
function countUpSix() {
  if (sixCounted) return;
  sixCounted = true;
  const start = performance.now();
  const dur = 1100;
  const tick = (now) => {
    const p = Math.min((now - start) / dur, 1);
    big6.textContent = Math.round(p * 6);
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---------- constellation ---------- */
const constBox = document.getElementById("constellation");
const constHint = document.getElementById("constHint");
const constNext = document.getElementById("constNext");
const N = 8;
let constReady = false;

function heartPoints(n) {
  const cx = 150, cy = 152, s = 6.8;
  return Array.from({ length: n }, (_, k) => {
    const t = (k / n) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    return [cx + x * s, cy - y * s];
  });
}

function buildConstellation() {
  const points = heartPoints(N);
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 300 300");
  svg.setAttribute("role", "group");
  svg.setAttribute("aria-label", "Созвездие в форме сердца");
  const line = document.createElementNS(svgNS, "polyline");
  line.setAttribute("class", "const-line");
  svg.appendChild(line);

  points.forEach(([x, y]) => {
    const g = document.createElementNS(svgNS, "g");
    g.setAttribute("class", "const-star");
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "button");
    g.setAttribute("aria-label", "Звезда созвездия");

    const glow = document.createElementNS(svgNS, "circle");
    glow.setAttribute("class", "glow");
    glow.setAttribute("cx", x); glow.setAttribute("cy", y); glow.setAttribute("r", 14);
    const core = document.createElementNS(svgNS, "circle");
    core.setAttribute("class", "core");
    core.setAttribute("cx", x); core.setAttribute("cy", y); core.setAttribute("r", 5);
    const hit = document.createElementNS(svgNS, "circle");
    hit.setAttribute("fill", "transparent");
    hit.setAttribute("cx", x); hit.setAttribute("cy", y); hit.setAttribute("r", 18);

    g.appendChild(glow);
    g.appendChild(core);
    g.appendChild(hit);
    svg.appendChild(g);
  });
  constBox.appendChild(svg);
  return { svg, points };
}

function resetConstellation() {
  if (constReady) return;
  const { svg, points } = buildConstellation();
  const line = svg.querySelector(".const-line");
  const starsEl = svg.querySelectorAll(".const-star");
  const visited = new Array(N).fill(false);
  const path = [];
  let start = -1;
  let done = false;

  const neighbors = (i) => [(i + 1) % N, (i - 1 + N) % N];
  const drawLine = () => {
    const pts = path.map((k) => points[k].map((v) => v.toFixed(1)).join(","));
    line.setAttribute("points", pts.join(" "));
  };
  const finish = () => {
    done = true;
    constBox.classList.add("done");
    constNext.disabled = false;
    constHint.textContent = "Сердце собрано!";
  };

  const fire = (i) => {
    if (done) return;
    if (visited[i]) {
      // замкнуть петлю: клик на первую звезду, когда остальные расставлены
      if (i === start && path.length === N - 1) {
        path.push(i);
        drawLine();
        finish();
      }
      return;
    }
    if (path.length > 0 && !neighbors(path[path.length - 1]).includes(i)) return;
    visited[i] = true;
    if (path.length === 0) start = i;
    path.push(i);
    starsEl[i].classList.add("lit");
    drawLine();
    constHint.textContent = `Звёзд зажжено: ${path.length} из ${N}`;
    if (path.length === N) finish();
  };

  starsEl.forEach((el, i) => {
    const click = () => fire(i);
    el.addEventListener("click", click);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); click(); }
    });
  });
  constReady = true;
}

/* ---------- reasons ---------- */
const reasonsEl = document.getElementById("reasons");
REASONS.forEach((text, i) => {
  const li = document.createElement("li");
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "reason";
  const num = document.createElement("span");
  num.className = "num";
  num.textContent = String(i + 1).padStart(2, "0");
  const txt = document.createElement("span");
  txt.className = "txt";
  txt.textContent = text;
  btn.append(num, txt);
  btn.addEventListener("click", () => btn.classList.toggle("done"));
  li.appendChild(btn);
  reasonsEl.appendChild(li);
});

/* ---------- final ---------- */
document.getElementById("daysNum").textContent = daysTogether;
const heartsBox = document.getElementById("hearts");
let heartsSpawned = false;
function spawnHearts() {
  if (heartsSpawned) return;
  heartsSpawned = true;
  for (let i = 0; i < 14; i++) {
    const h = document.createElement("span");
    h.className = "heart";
    h.textContent = Math.random() > 0.5 ? "♥" : "✦";
    h.style.left = Math.random() * 100 + "%";
    h.style.setProperty("--dur", (4 + Math.random() * 4).toFixed(1) + "s");
    h.style.setProperty("--delay", (Math.random() * 5).toFixed(1) + "s");
    heartsBox.appendChild(h);
  }
}