// =====================================================
// Banking Roadmap — interactive logic + AES-GCM unlock
// =====================================================

// ---------- Decrypt with Web Crypto ----------
const b64ToBuf = (b64) => Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer;

async function deriveKey(password, saltBuf, iter) {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]);
  return await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: saltBuf, iterations: iter, hash: "SHA-256" },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"]
  );
}

async function decryptBundle(password) {
  const b = window.ENC_BUNDLE;
  if (!b) throw new Error("ENC_BUNDLE missing");
  const salt = b64ToBuf(b.salt);
  const iv = b64ToBuf(b.iv);
  const ct = b64ToBuf(b.ct);
  const key = await deriveKey(password, salt, b.iter);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
  return JSON.parse(new TextDecoder().decode(plain));
}

// ---------- Lock-screen flow ----------
const lockScreen = document.getElementById("lockScreen");
const unlockForm = document.getElementById("unlockForm");
const pwInput = document.getElementById("pwInput");
const unlockBtn = document.getElementById("unlockBtn");
const pwError = document.getElementById("pwError");
const pwLoading = document.getElementById("pwLoading");
const mdBtn = document.getElementById("mdBtn");
const mdModal = document.getElementById("mdModal");
const mdContent = document.getElementById("mdContent");
const mdClose = document.getElementById("mdClose");

let D; // data once unlocked

unlockForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  pwError.classList.add("hidden");
  pwLoading.classList.remove("hidden");
  unlockBtn.disabled = true;
  try {
    const decoded = await decryptBundle(pwInput.value);
    D = decoded.data;
    window.MARKDOWN = decoded.markdown;
    mdContent.textContent = window.MARKDOWN;
    sessionStorage.setItem("unlocked", "1");
    sessionStorage.setItem("pw", pwInput.value);
    lockScreen.style.transition = "opacity 0.5s";
    lockScreen.style.opacity = "0";
    setTimeout(() => { lockScreen.style.display = "none"; }, 500);
    mdBtn.classList.remove("hidden");
    renderAll();
  } catch (err) {
    pwError.classList.remove("hidden");
  } finally {
    pwLoading.classList.add("hidden");
    unlockBtn.disabled = false;
  }
});

mdBtn.addEventListener("click", () => mdModal.classList.remove("hidden"));
mdClose.addEventListener("click", () => mdModal.classList.add("hidden"));
mdModal.addEventListener("click", (e) => { if (e.target === mdModal) mdModal.classList.add("hidden"); });

// Auto-unlock if same session already unlocked (saves typing on reload)
window.addEventListener("DOMContentLoaded", async () => {
  if (sessionStorage.getItem("unlocked") === "1" && sessionStorage.getItem("pw")) {
    pwInput.value = sessionStorage.getItem("pw");
    unlockForm.dispatchEvent(new Event("submit"));
  }
});

// ---------- Renderers ----------
function setText(id, html) { const el = document.getElementById(id); if (el) el.innerHTML = html; }

function renderTexts(t) {
  setText("heroSubtitle", t.heroSubtitle);
  setText("examsBadge", "✓ " + t.examsBadge);
  setText("examsSubtitle", t.examsSubtitle);
  setText("eligibilitySubtitle", t.eligibilitySubtitle);
  setText("syllabusSubtitle", t.syllabusSubtitle);
  setText("youtubeSubtitle", t.youtubeSubtitle);
  setText("paidSubtitle", t.paidSubtitle);
  setText("roadmapSubtitle", t.roadmapSubtitle);
  setText("toppersSubtitle", t.toppersSubtitle);
  setText("actionsSubtitle", t.actionsSubtitle);
  setText("calendarSubtitle", t.calendarSubtitle);
  setText("footerTagline", t.footerTagline);
  setText("footerBuiltFor", t.footerBuiltFor);

  setText("calendarFooter",
    '⚠ ' + t.calendarFooter +
    ' <a class="underline" href="https://www.ibps.in" target="_blank">ibps.in</a>, ' +
    '<a class="underline" href="https://www.sbi.co.in/careers" target="_blank">sbi.co.in/careers</a>, ' +
    '<a class="underline" href="https://opportunities.rbi.org.in" target="_blank">opportunities.rbi.org.in</a>, ' +
    '<a class="underline" href="https://www.nabard.org" target="_blank">nabard.org</a>.');

  setText("excludedBlock", `
    <div class="p-6 rounded-2xl bg-rose/5 border border-rose/20">
      <h3 class="font-bold text-rose mb-3 flex items-center gap-2">
        <span class="w-2 h-2 rounded-full bg-rose"></span>${t.excludedTitle}
      </h3>
      <ul class="text-sm text-ink/70 space-y-1.5 leading-relaxed">
        ${t.excludedItems.map(([n, d]) => `<li>• <strong>${n}</strong> — ${d}</li>`).join("")}
      </ul>
      <p class="mt-3 text-xs text-ink/60 italic">${t.excludedNote}</p>
    </div>`);

  setText("hiddenAdvantage", `
    <div class="p-6 rounded-2xl bg-gold/10 border border-gold/30">
      <h3 class="font-bold text-navy mb-2">${t.hiddenAdvantage.title}</h3>
      <p class="text-ink/70 text-sm leading-relaxed">${t.hiddenAdvantage.body}</p>
    </div>`);

  setText("combosBlock", `
    <div class="p-6 rounded-2xl bg-white/5 border border-white/10">
      <h4 class="font-bold text-gold mb-3">${t.combosTitle}</h4>
      <ul class="text-sm text-white/80 space-y-2">
        ${t.combos.map(([k, v]) => `<li><strong class="text-white">${k}</strong> ${v}</li>`).join("")}
      </ul>
    </div>`);

  setText("takeawaysBlock", `
    <div class="p-6 rounded-2xl bg-navy text-white">
      <h4 class="font-bold text-gold mb-3">Recurring takeaways</h4>
      <ol class="text-sm text-white/80 space-y-2 list-decimal list-inside">
        ${t.takeaways.map(([k, v]) => `<li><strong>${k}</strong> — ${v}</li>`).join("")}
      </ol>
    </div>`);
}

function renderAll() {
  renderTexts(D.texts);

// -------- Countdown --------
function updateCountdown() {
  const targets = {
    "cd-rbi": new Date("2026-04-28T09:00:00+05:30"),
    "cd-sbi": new Date("2026-08-01T09:00:00+05:30"),
    "cd-ibps": new Date("2026-08-22T09:00:00+05:30"),
    "cd-clerk": new Date("2026-10-10T09:00:00+05:30"),
  };
  const now = new Date();
  for (const [id, t] of Object.entries(targets)) {
    const el = document.getElementById(id);
    if (!el) continue;
    const diff = t - now;
    if (diff <= 0) { el.textContent = "Live"; continue; }
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    el.textContent = days + "d";
  }
}
updateCountdown();
setInterval(updateCountdown, 60000);

// -------- Theme toggle --------
const root = document.documentElement;
const tBtn = document.getElementById("themeToggle");
if (localStorage.getItem("theme") === "dark") root.classList.add("dark");
tBtn.addEventListener("click", () => {
  root.classList.toggle("dark");
  localStorage.setItem("theme", root.classList.contains("dark") ? "dark" : "light");
});

// -------- Exams Grid --------
const examsGrid = document.getElementById("examsGrid");
const colorMap = {
  rose: "from-rose/20 to-rose/5 border-rose/30 text-rose",
  accent: "from-accent/20 to-accent/5 border-accent/30 text-accent",
  navy: "from-navy/20 to-navy/5 border-navy/30 text-navy",
  mint: "from-mint/20 to-mint/5 border-mint/30 text-mint",
  gold: "from-gold/30 to-gold/10 border-gold/40 text-navy",
};
examsGrid.innerHTML = D.exams.map(e => {
  const c = colorMap[e.color] || colorMap.accent;
  return `
  <div class="group rounded-2xl border bg-gradient-to-br ${c} p-6 hover:scale-[1.02] hover:shadow-lg transition-all">
    <div class="flex items-start justify-between mb-3">
      <h3 class="font-serif font-bold text-xl leading-tight">${e.name}</h3>
      <span class="text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded-full bg-white/60 text-ink/70">${e.difficulty}</span>
    </div>
    <div class="text-xs text-ink/60 mb-1">By <strong>${e.body}</strong></div>
    <div class="text-sm text-ink/70 mb-4">${e.post}</div>
    <div class="text-sm font-bold text-navy border-t border-ink/10 pt-3 flex items-center gap-2">
      <span class="text-gold">₹</span> ${e.salary} <span class="text-xs font-normal text-ink/50">in-hand</span>
    </div>
  </div>`;
}).join("");

// -------- Timeline --------
const tl = document.getElementById("timeline");
tl.innerHTML = D.timeline.map((t, i) => {
  const side = i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse";
  const ringClass = t.highlight ? "ring-4 ring-gold/50" : "";
  return `
  <div class="flex ${side} items-center gap-6">
    <div class="flex-1 md:text-right">
      <div class="hidden md:block ${i % 2 === 0 ? "md:text-right" : "md:text-left"}">
        <div class="text-gold font-bold text-sm uppercase tracking-wider">${t.date}</div>
        <div class="font-serif text-2xl font-bold text-white mt-1">${t.exam}</div>
        <div class="text-white/60 text-sm mt-1">${t.note}</div>
      </div>
    </div>
    <div class="relative z-10 shrink-0 ml-4 md:ml-0">
      <div class="w-12 h-12 rounded-full bg-gradient-to-br from-gold to-accent flex items-center justify-center text-2xl ${ringClass}">${t.emoji}</div>
    </div>
    <div class="flex-1 md:hidden">
      <div class="text-gold font-bold text-xs uppercase tracking-wider">${t.date}</div>
      <div class="font-serif text-xl font-bold text-white mt-1">${t.exam}</div>
      <div class="text-white/60 text-xs mt-1">${t.note}</div>
    </div>
    <div class="hidden md:block flex-1">
      <span class="inline-block text-xs px-3 py-1 rounded-full bg-white/10 text-white/80 border border-white/20">${t.phase}</span>
    </div>
  </div>`;
}).join("");

// -------- Eligibility table --------
const elTable = document.getElementById("eligibilityTable");
elTable.innerHTML = D.eligibility.map(e => {
  let badge;
  if (e.ok === true) badge = `<span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-mint/15 text-mint font-semibold text-xs">✓ Eligible</span>`;
  else if (e.ok === "conditional") badge = `<span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gold/20 text-navy font-semibold text-xs">⚠ Verify ${e.note || ""}</span>`;
  else badge = `<span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose/15 text-rose font-semibold text-xs">✗ Not eligible</span>`;
  return `
  <tr class="hover:bg-ink/2">
    <td class="px-6 py-4 font-semibold">${e.exam}</td>
    <td class="px-6 py-4 text-ink/70">${e.req}</td>
    <td class="px-6 py-4">${badge}</td>
  </tr>`;
}).join("");

// -------- Syllabus accordion --------
const sa = document.getElementById("syllabusAccordion");
sa.innerHTML = D.syllabus.map((s, i) => `
  <details class="group bg-white border border-ink/10 rounded-2xl overflow-hidden" ${i === 0 ? "open" : ""}>
    <summary class="flex items-center justify-between px-6 py-5 cursor-pointer hover:bg-ink/2 transition list-none">
      <div class="flex items-center gap-4">
        <span class="text-3xl">${s.icon}</span>
        <span class="font-serif font-bold text-xl">${s.title}</span>
      </div>
      <svg class="w-5 h-5 text-ink/40 group-open:rotate-180 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
    </summary>
    <div class="px-6 pb-6 grid md:grid-cols-2 gap-6 border-t border-ink/5 pt-5">
      <div>
        <div class="text-xs font-bold uppercase tracking-wider text-mint mb-2">Prelims</div>
        <ul class="text-sm space-y-1.5 text-ink/70">${s.prelims.map(p => `<li class="flex gap-2"><span class="text-mint">▸</span><span>${p}</span></li>`).join("")}</ul>
      </div>
      <div>
        <div class="text-xs font-bold uppercase tracking-wider text-rose mb-2">Mains</div>
        <ul class="text-sm space-y-1.5 text-ink/70">${s.mains.map(p => `<li class="flex gap-2"><span class="text-rose">▸</span><span>${p}</span></li>`).join("")}</ul>
      </div>
    </div>
  </details>
`).join("");

// -------- YouTube tabs --------
const ytTabs = document.querySelectorAll(".yt-tab");
const ytGrid = document.getElementById("ytGrid");
function renderYT(tab) {
  const items = D.youtube[tab] || [];
  ytGrid.innerHTML = items.map(it => `
    <a href="${it.url}" target="_blank" rel="noopener" class="group block rounded-2xl border border-ink/10 bg-white p-5 hover:shadow-xl hover:-translate-y-1 transition-all">
      <div class="flex items-center gap-2 mb-3">
        <div class="w-10 h-10 rounded-lg bg-rose/10 flex items-center justify-center text-rose text-xl">▶</div>
        <div class="font-bold leading-tight text-sm">${it.name}</div>
      </div>
      <div class="font-serif text-base font-semibold mb-2 text-navy">${it.playlist}</div>
      <div class="text-xs text-ink/60 leading-relaxed">${it.why}</div>
      <div class="mt-3 text-xs text-accent font-medium group-hover:underline">Open playlist →</div>
    </a>
  `).join("");
}
renderYT("quant");
ytTabs.forEach(t => t.addEventListener("click", () => {
  ytTabs.forEach(x => { x.classList.remove("bg-navy", "text-white"); x.classList.add("hover:bg-ink/10"); });
  t.classList.add("bg-navy", "text-white");
  t.classList.remove("hover:bg-ink/10");
  renderYT(t.dataset.tab);
}));

// -------- Paid courses --------
function paidCard(c) {
  const star = c.best ? `<span class="absolute -top-2 -right-2 bg-gold text-navy text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full">★ Best</span>` : "";
  return `
  <a href="${c.url}" target="_blank" rel="noopener" class="relative block rounded-2xl bg-white/5 backdrop-blur border border-white/10 p-5 hover:bg-white/10 hover:border-gold/40 transition-all">
    ${star}
    <div class="flex items-baseline justify-between mb-2 gap-3">
      <div class="font-serif font-bold text-lg leading-tight">${c.name}</div>
    </div>
    <div class="text-gold font-bold text-sm mb-3">${c.price}</div>
    <div class="text-xs text-white/70 mb-3 leading-relaxed"><strong class="text-white/90">Includes:</strong> ${c.includes}</div>
    <div class="text-xs text-white/60 italic leading-relaxed">${c.why}</div>
  </a>`;
}
document.getElementById("paidPO").innerHTML = D.paidPO.map(paidCard).join("");
document.getElementById("paidRBI").innerHTML = D.paidRBI.map(paidCard).join("");

// -------- Phase strip --------
document.getElementById("phaseStrip").innerHTML = D.phases.map(p => `
  <div class="rounded-2xl border ${p.color} p-5">
    <div class="text-xs uppercase tracking-wider font-bold opacity-70">Weeks ${p.weeks}</div>
    <div class="font-serif font-bold text-xl mt-1">${p.title}</div>
    <div class="text-xs mt-2 opacity-70">${p.dates}</div>
    <div class="text-sm mt-3 leading-relaxed">${p.goal}</div>
  </div>
`).join("");

// -------- Day splits --------
document.getElementById("weekdaySplit").innerHTML = D.weekday.map(d => `
  <li class="flex items-start gap-3 pb-3 border-b border-ink/5 last:border-0">
    <span class="shrink-0 inline-block w-16 text-xs font-bold text-accent bg-accent/10 px-2 py-1 rounded-md text-center">${d.time}</span>
    <div class="flex-1">
      <div class="font-medium">${d.task}</div>
      ${d.source ? `<div class="text-xs text-ink/50 mt-0.5">${d.source}</div>` : ""}
    </div>
  </li>
`).join("");

document.getElementById("weekendSplit").innerHTML = D.weekend.map(d => `
  <li class="flex items-start gap-3 pb-3 border-b border-ink/5 last:border-0">
    <span class="shrink-0 inline-block w-16 text-xs font-bold text-navy bg-gold/30 px-2 py-1 rounded-md text-center">${d.time}</span>
    <div class="flex-1">
      <div class="font-medium">${d.task}</div>
      ${d.source ? `<div class="text-xs text-ink/50 mt-0.5">${d.source}</div>` : ""}
    </div>
  </li>
`).join("");

// -------- Week table --------
document.getElementById("weekTable").innerHTML = D.weekTable.map(w => `
  <tr class="hover:bg-ink/2">
    <td class="px-4 py-3 font-bold text-accent">${w.wk}</td>
    <td class="px-4 py-3">${w.q}</td>
    <td class="px-4 py-3">${w.r}</td>
    <td class="px-4 py-3">${w.e}</td>
  </tr>
`).join("");

// -------- Toppers --------
function videoIdFromUrl(u) {
  const m = u.match(/[?&]v=([^&]+)/);
  return m ? m[1] : null;
}
document.getElementById("topperGrid").innerHTML = D.toppers.map(t => {
  const id = videoIdFromUrl(t.url);
  const thumb = id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : "";
  return `
  <a href="${t.url}" target="_blank" rel="noopener" class="group block rounded-2xl overflow-hidden bg-white border border-ink/10 hover:shadow-xl transition-all">
    <div class="relative aspect-video bg-ink/10 overflow-hidden">
      ${thumb ? `<img src="${thumb}" alt="${t.name}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform" />` : ""}
      <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
      <div class="absolute bottom-3 left-3 right-3 text-white">
        <div class="font-serif font-bold text-lg leading-tight">${t.name}</div>
      </div>
      <div class="absolute top-3 right-3 w-10 h-10 rounded-full bg-rose/90 flex items-center justify-center text-white">▶</div>
    </div>
    <div class="p-4">
      <div class="text-xs text-ink/50 uppercase tracking-wider">${t.exam}</div>
      <div class="text-sm font-medium mt-1">${t.channel}</div>
    </div>
  </a>`;
}).join("");

// -------- Habits --------
document.getElementById("habitsGrid").innerHTML = D.habits.map((h, i) => `
  <div class="group p-6 rounded-2xl border border-ink/10 bg-white hover:border-gold/40 hover:shadow-md transition">
    <div class="flex items-start gap-4">
      <div class="shrink-0 w-10 h-10 rounded-full bg-navy text-gold font-bold flex items-center justify-center font-serif">${i + 1}</div>
      <div>
        <div class="font-serif font-bold text-lg">${h.title}</div>
        <div class="text-sm text-ink/60 mt-1 leading-relaxed">${h.body}</div>
      </div>
    </div>
  </div>
`).join("");

// -------- Action items --------
document.getElementById("actionList").innerHTML = D.actions.map((a, i) => `
  <li class="flex items-start gap-4 p-5 rounded-2xl bg-white/10 backdrop-blur border border-white/20">
    <div class="shrink-0 w-10 h-10 rounded-full bg-gold text-navy font-bold flex items-center justify-center text-lg font-serif">${i + 1}</div>
    <div>
      <div class="text-gold font-bold text-sm uppercase tracking-wider">${a.day}</div>
      <div class="text-base mt-1 leading-relaxed">${a.task}</div>
    </div>
  </li>
`).join("");

} // end renderAll()

// -------- Smooth scroll (works regardless of unlock state) --------
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener("click", e => {
    const id = a.getAttribute("href");
    if (id.length > 1) {
      const t = document.querySelector(id);
      if (t) { e.preventDefault(); t.scrollIntoView({ behavior: "smooth", block: "start" }); }
    }
  });
});
