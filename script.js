/* =========================================================
   SITE SETTINGS — edit this block to change prices, packages,
   photos and where enquiries are sent. Nothing else needs touching.
   ========================================================= */
const CONFIG = {
  // Paste the Google Apps Script "Web app" URL here (see README.md).
  // While empty, enquiries are kept in this browser only and the client
  // is sent to WhatsApp instead.
  sheetEndpoint: "",

  whatsapp: "917428765482", // country code + number, no "+" or spaces
  instagram: "",            // e.g. "https://instagram.com/yourhandle" (leave empty to hide)

  currency: "₹",
  extraGuestRate: 3000,     // each extra person on a bride/engagement package
  earlyStart: { before: "07:00", fee: 1500 }, // added automatically when ready-by is earlier

  // Dates you are already booked (YYYY-MM-DD). The form warns, but still accepts, these dates.
  bookedDates: [],

  packages: [
    {
      id: "bridal-luxe", name: "Bridal Luxe", tag: "Signature", price: 25000, unit: "per bride", perPerson: false,
      desc: "Airbrush or HD finish, built to last through a long wedding day and look good on camera.",
      includes: ["Airbrush / HD makeup", "Bridal hairstyle", "Dupatta setting", "Premium lashes", "Touch-up kit"],
    },
    {
      id: "bridal-classic", name: "Bridal Classic", price: 15000, unit: "per bride", perPerson: false,
      desc: "A refined HD bridal look for the wedding, pheras or nikah.",
      includes: ["HD makeup", "Bridal hairstyle", "Draping", "Lashes"],
    },
    {
      id: "engagement", name: "Engagement & Reception", price: 8000, unit: "per look", perPerson: false,
      desc: "Evening glam for rokas, ring ceremonies and receptions.",
      includes: ["HD makeup", "Hairstyle", "Draping"],
    },
    {
      id: "party", name: "Party Glam", price: 3500, unit: "per person", perPerson: true,
      desc: "For guests, sisters, mothers and festive nights. Book for the whole family.",
      includes: ["Makeup", "Simple hairstyle", "Lashes"],
    },
    {
      id: "editorial", name: "Editorial & Shoot", price: 6000, unit: "per look", perPerson: true,
      desc: "Makeup made for lenses and lighting: pre-wedding shoots, portfolios and brand shoots.",
      includes: ["Camera-ready makeup", "Hair", "On-set touch-ups"],
    },
    {
      id: "hair", name: "Hair Only", price: 1500, unit: "per person", perPerson: true,
      desc: "Buns, waves, braids and blowouts for when you are doing your own face.",
      includes: ["Hairstyle", "Accessory setting"],
    },
  ],

  locations: [
    { id: "studio",     name: "At the studio",     note: "Gaur City 2",       fee: 0,    needsAddress: false },
    { id: "nearby",     name: "Your place, nearby", note: "Gr. Noida West",   fee: 0,    needsAddress: true },
    { id: "ncr",        name: "Noida · Delhi NCR", note: "Home or venue",     fee: 1500, needsAddress: true },
    { id: "outstation", name: "Outstation",        note: "Destination",       fee: null, needsAddress: true },
  ],

  addons: [
    { id: "trial",   name: "Bridal trial",           price: 3000 },
    { id: "draping", name: "Saree / dupatta draping", price: 500 },
    { id: "lashes",  name: "Premium lashes",          price: 400 },
    { id: "nails",   name: "Nail paint & extensions", price: 800 },
  ],

  // Portfolio. Put photos in assets/img/ and set `src`, e.g. "assets/img/bridal-1.jpg".
  // Frames with no src show a tonal placeholder.
  // size: a (large) · b · c · d · e · f — controls the magazine-style layout.
  gallery: [
    { src: "", title: "The Winter Bride",  cat: "bridal",    size: "a", tone: ["#163a4f", "#9dbdb8"] },
    { src: "", title: "Soft Gold",         cat: "party",     size: "b", tone: ["#2f5e6e", "#dce7e3"] },
    { src: "", title: "Sea Glass Lids",    cat: "editorial", size: "c", tone: ["#0e2433", "#2f5e6e"] },
    { src: "", title: "Low Bun, Fresh Florals", cat: "hair", size: "d", tone: ["#1d4a5c", "#c9d8d3"] },
    { src: "", title: "Reception Red",     cat: "bridal",    size: "e", tone: ["#0b1d2a", "#5b8a8f"] },
    { src: "", title: "Haldi Morning",     cat: "party",     size: "f", tone: ["#2f5e6e", "#f3f0e8"] },
  ],
};

/* =========================================================
   Below this line: behaviour
   ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const money = (n) => CONFIG.currency + Math.round(n).toLocaleString("en-IN");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const waLink = (text = "") => `https://wa.me/${CONFIG.whatsapp}${text ? "?text=" + encodeURIComponent(text) : ""}`;

/* ---------- Render: packages, add-ons, chips ---------- */
function renderPackages() {
  $("#packageList").innerHTML = CONFIG.packages.map((p, i) => `
    <article class="pkg reveal" tabindex="0" role="button" data-pkg="${p.id}" aria-label="Book ${esc(p.name)}">
      <span class="pkg__no">${String(i + 1).padStart(2, "0")}</span>
      <h3 class="pkg__name">${esc(p.name)}${p.tag ? `<span class="pkg__tag">${esc(p.tag)}</span>` : ""}</h3>
      <p class="pkg__price"><small>from</small>${money(p.price)}</p>
      <p class="pkg__desc">${esc(p.desc)} <em>· ${esc(p.unit)}</em></p>
      <ul class="pkg__incl">${p.includes.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      <span class="pkg__go">Book this →</span>
    </article>`).join("");

  $("#addonList").innerHTML =
    CONFIG.addons.map((a) => `<li><span>${esc(a.name)}</span><span>${money(a.price)}</span></li>`).join("") +
    `<li><span>Early start (ready before ${fmtTime(CONFIG.earlyStart.before)})</span><span>${money(CONFIG.earlyStart.fee)}</span></li>` +
    `<li><span>Extra person on a bridal booking</span><span>${money(CONFIG.extraGuestRate)}</span></li>`;

  $("#packageChips").innerHTML = CONFIG.packages.map((p) => `
    <label class="chip"><input type="radio" name="package" value="${p.id}"><b>${esc(p.name)}</b><small>${money(p.price)} ${esc(p.unit)}</small></label>`).join("");

  $("#locationChips").innerHTML = CONFIG.locations.map((l, i) => `
    <label class="chip"><input type="radio" name="location" value="${l.id}" ${i === 0 ? "checked" : ""}><b>${esc(l.name)}</b><small>${esc(l.note)} · ${l.fee === null ? "quoted" : l.fee ? "+" + money(l.fee) : "no travel fee"}</small></label>`).join("");

  $("#addonChecks").innerHTML = CONFIG.addons.map((a) => `
    <label class="check"><input type="checkbox" name="addons" value="${a.id}"> ${esc(a.name)} <em>${money(a.price)}</em></label>`).join("");

  $$(".pkg").forEach((el) => {
    const go = () => choosePackage(el.dataset.pkg, true);
    el.addEventListener("click", go);
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });
}

function choosePackage(id, scroll) {
  const input = $(`#packageChips input[value="${id}"]`);
  if (!input) return;
  input.checked = true;
  if (id.startsWith("bridal")) $("#occasion").value = "Wedding";
  else if (id === "engagement") $("#occasion").value = "Engagement / Roka";
  else if (id === "editorial") $("#occasion").value = "Photoshoot";
  else if (id === "party") $("#occasion").value = "Party / Festive";
  update();
  if (scroll) $("#reserve").scrollIntoView({ behavior: "smooth" });
}

/* ---------- Render: gallery ---------- */
function renderGallery() {
  const grid = $("#gallery");
  grid.innerHTML = CONFIG.gallery.map((g, i) => {
    const media = g.src
      ? `<img src="${esc(g.src)}" alt="${esc(g.title)}" loading="lazy">`
      : `<div class="plate__ph" style="background:linear-gradient(160deg, ${g.tone[0]}, ${g.tone[1]})"><span>${esc(g.title.split(" ").slice(-1)[0])}</span></div>`;
    return `<button class="plate plate--${g.size} reveal" type="button" data-cat="${g.cat}" data-i="${i}">
      ${media}<span class="plate__cap"><b>${esc(g.title)}</b><i>${esc(g.cat)}</i></span></button>`;
  }).join("");

  $$(".frame__filters button").forEach((btn) => btn.addEventListener("click", () => {
    $$(".frame__filters button").forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-selected", b === btn); });
    const f = btn.dataset.filter;
    $$(".plate", grid).forEach((p) => p.classList.toggle("is-hidden", f !== "all" && p.dataset.cat !== f));
  }));

  const lb = $("#lightbox");
  const close = () => { lb.hidden = true; document.body.style.overflow = ""; };
  grid.addEventListener("click", (e) => {
    const p = e.target.closest(".plate"); if (!p) return;
    const g = CONFIG.gallery[p.dataset.i];
    $("#lightboxMedia").innerHTML = p.querySelector("img, .plate__ph").outerHTML;
    $("#lightboxCap").textContent = `${g.title} — ${g.cat}`;
    lb.hidden = false; document.body.style.overflow = "hidden";
    $(".lightbox__close").focus();
  });
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.closest(".lightbox__close")) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !lb.hidden) close(); });
}

/* ---------- Estimate ---------- */
const form = $("#bookingForm");
function fmtTime(t) {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}
function fmtDate(iso) {
  return new Date(iso + "T00:00").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

function readForm() {
  const fd = new FormData(form);
  const pkg = CONFIG.packages.find((p) => p.id === fd.get("package"));
  const loc = CONFIG.locations.find((l) => l.id === fd.get("location"));
  const addons = CONFIG.addons.filter((a) => fd.getAll("addons").includes(a.id));
  const people = Math.max(1, Math.min(30, parseInt(fd.get("people"), 10) || 1));
  return {
    pkg, loc, addons, people,
    name: (fd.get("name") || "").trim(),
    phone: (fd.get("phone") || "").replace(/\D/g, ""),
    date: fd.get("date"), readyBy: fd.get("readyBy"),
    occasion: fd.get("occasion"),
    address: (fd.get("address") || "").trim(),
    notes: (fd.get("notes") || "").trim(),
    contactPref: fd.get("contactPref"),
    honeypot: fd.get("website"),
  };
}

function estimate(d) {
  const rows = [];
  let total = 0, quoted = false;
  if (!d.pkg) return { rows, total: null };

  if (d.pkg.perPerson) {
    rows.push([`${d.pkg.name} × ${d.people}`, d.pkg.price * d.people]);
  } else {
    rows.push([d.pkg.name, d.pkg.price]);
    if (d.people > 1) rows.push([`Additional ${d.people - 1} ${d.people === 2 ? "person" : "people"}`, (d.people - 1) * CONFIG.extraGuestRate]);
  }
  d.addons.forEach((a) => rows.push([a.name, a.price]));
  if (d.readyBy && d.readyBy < CONFIG.earlyStart.before) rows.push([`Early start`, CONFIG.earlyStart.fee]);
  if (d.loc) {
    if (d.loc.fee === null) { rows.push(["Travel & stay", "Quoted"]); quoted = true; }
    else if (d.loc.fee > 0) rows.push(["Travel", d.loc.fee]);
  }
  rows.forEach(([, v]) => { if (typeof v === "number") total += v; });
  return { rows, total, quoted };
}

function update() {
  const d = readForm();
  const est = estimate(d);

  $("#estPkg").textContent = d.pkg ? d.pkg.name : "Choose a package";
  $("#estRows").innerHTML = est.rows.map(([k, v]) =>
    `<div><dt>${esc(k)}</dt><dd>${typeof v === "number" ? money(v) : esc(v)}</dd></div>`).join("");
  $("#estTotal").textContent = est.total === null ? "—" : money(est.total) + (est.quoted ? "+" : "");

  $("#peopleHint").textContent = d.pkg && !d.pkg.perPerson
    ? `Bride / main client plus family (${money(CONFIG.extraGuestRate)} each)`
    : "Everyone who needs makeup or hair";

  const dateBox = $("#estDate");
  if (d.date) {
    const m = new Date(d.date + "T00:00").getMonth();
    const peak = m >= 9 || m <= 1; // Oct–Feb
    const booked = CONFIG.bookedDates.includes(d.date);
    dateBox.hidden = false;
    dateBox.innerHTML = `<small>Date</small>${esc(fmtDate(d.date))}${d.readyBy ? " · ready by " + fmtTime(d.readyBy) : ""}` +
      (booked ? `<span class="warn">This date is already partly booked. Send the enquiry and Tanya will check if she can fit you in.</span>`
       : peak ? `<span class="warn" style="color:var(--tide)">Peak wedding season. Book early.</span>` : "");
  } else dateBox.hidden = true;

  const needs = d.loc ? d.loc.needsAddress : true;
  $("#addressField").style.display = needs ? "" : "none";
  return { d, est };
}

/* ---------- Validation ---------- */
function setError(name, msg) {
  const el = $(`.field__error[data-for="${name}"]`);
  if (el) el.textContent = msg || "";
  const field = el && el.closest(".field");
  if (field) field.classList.toggle("is-invalid", !!msg);
}
function validate(d) {
  const errs = {};
  if (!d.pkg) errs.package = "Pick a package. It doesn't have to be final.";
  if (!d.date) errs.date = "Choose your event date.";
  else if (d.date < todayISO()) errs.date = "That date has already passed.";
  if (d.name.length < 2) errs.name = "Tell us your name.";
  if (!/^[6-9]\d{9}$/.test(d.phone)) errs.phone = "Enter a 10-digit Indian mobile number.";
  if (d.loc && d.loc.needsAddress && d.address.length < 4) errs.address = "Add the venue or area so travel can be planned.";
  ["package", "date", "name", "phone", "address"].forEach((k) => setError(k, errs[k]));
  return errs;
}
function todayISO() {
  const t = new Date(); t.setMinutes(t.getMinutes() - t.getTimezoneOffset());
  return t.toISOString().slice(0, 10);
}

/* ---------- Submit ---------- */
function makeRef() {
  const a = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let s = ""; for (let i = 0; i < 5; i++) s += a[Math.floor(Math.random() * a.length)];
  return "TS-" + s;
}

function waMessage(p) {
  return [
    `Hi Tanya, I just sent an enquiry on your website (${p.ref}).`,
    ``,
    `Name: ${p.name}`,
    `Package: ${p.package}`,
    `Occasion: ${p.occasion}`,
    `People: ${p.people}`,
    `Date: ${p.eventDate}${p.readyBy ? ", ready by " + p.readyBy : ""}`,
    `Location: ${p.locationType}${p.address ? " — " + p.address : ""}`,
    p.addons ? `Add-ons: ${p.addons}` : null,
    `Estimate: ${p.estimate}`,
    p.notes ? `Notes: ${p.notes}` : null,
  ].filter((x) => x !== null).join("\n");
}

async function sendToSheet(payload) {
  if (!CONFIG.sheetEndpoint) throw new Error("No sheet endpoint configured");
  // Apps Script web apps do not return CORS headers, so the request is
  // sent as a "simple" form post (no-cors). The script still receives it.
  await fetch(CONFIG.sheetEndpoint, { method: "POST", mode: "no-cors", body: new URLSearchParams(payload) });
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const { d, est } = update();
  const errs = validate(d);
  if (Object.keys(errs).length) {
    const first = $(".is-invalid input, .is-invalid") || form;
    first.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  if (d.honeypot) return; // bot

  const payload = {
    ref: makeRef(),
    submittedAt: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
    name: d.name,
    phone: "+91 " + d.phone,
    occasion: d.occasion,
    package: d.pkg.name,
    people: String(d.people),
    eventDate: d.date,
    readyBy: fmtTime(d.readyBy),
    locationType: d.loc ? d.loc.name : "",
    address: d.loc && d.loc.needsAddress ? d.address : "Studio — Gaur City 2",
    addons: d.addons.map((a) => a.name).join(", "),
    notes: d.notes,
    contactPref: d.contactPref,
    estimate: est.total === null ? "" : money(est.total) + (est.quoted ? " + travel (quoted)" : ""),
    page: location.href.split("#")[0],
  };

  const btn = $(".form__submit");
  btn.disabled = true; btn.classList.add("is-loading");
  $(".form__submit-text").textContent = "Sending";

  // Always keep a local copy so nothing is lost if the network drops.
  try {
    const log = JSON.parse(localStorage.getItem("ts_enquiries") || "[]");
    log.push(payload); localStorage.setItem("ts_enquiries", JSON.stringify(log.slice(-50)));
  } catch (_) {}

  let savedOnline = true;
  try { await sendToSheet(payload); }
  catch (err) { savedOnline = false; console.warn("[booking] Not saved to sheet:", err.message); }

  btn.disabled = false; btn.classList.remove("is-loading");
  $(".form__submit-text").textContent = "Send enquiry";

  $("#sentName").textContent = d.name.split(" ")[0];
  $("#sentRef").textContent = payload.ref;
  $("#sentWa").href = waLink(waMessage(payload));
  if (!savedOnline) {
    $(".sent__body").innerHTML = `Your reference is <b>${esc(payload.ref)}</b>. Tap below to send your enquiry to Tanya on WhatsApp. It's already written for you.`;
  }
  form.closest(".reserve__layout").hidden = true;
  const sent = $("#sent"); sent.hidden = false; sent.focus();
  sent.scrollIntoView({ behavior: "smooth", block: "center" });
});

$("#sentAgain").addEventListener("click", () => {
  form.reset();
  $("#sent").hidden = true;
  form.closest(".reserve__layout").hidden = false;
  update();
  $("#reserve").scrollIntoView({ behavior: "smooth" });
});

/* ---------- Small interactions ---------- */
function wireForm() {
  const dateInput = $("#date");
  dateInput.min = todayISO();

  $$(".stepper button").forEach((b) => b.addEventListener("click", () => {
    const i = $("#people");
    i.value = Math.max(1, Math.min(30, (parseInt(i.value, 10) || 1) + Number(b.dataset.step)));
    update();
  }));
  $("#phone").addEventListener("input", (e) => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 10); });

  form.addEventListener("input", (e) => { update(); if (e.target.name) setError(e.target.name === "location" ? "address" : e.target.name, ""); });
  form.addEventListener("change", update);
}

function wireChrome() {
  const bar = $(".bar");
  const cover = $(".cover");
  const cta = $(".sticky-cta");
  new IntersectionObserver(([en]) => bar.classList.toggle("is-solid", !en.isIntersecting), { rootMargin: "-70px 0px 0px 0px" }).observe(cover);
  // hide the mobile "Reserve" bar on the cover (it has its own button) and inside the form
  const seen = new Map();
  const ctaIO = new IntersectionObserver((ents) => {
    ents.forEach((en) => seen.set(en.target, en.isIntersecting));
    cta.classList.toggle("is-away", [...seen.values()].some(Boolean));
  }, { threshold: 0.05 });
  ctaIO.observe(cover); ctaIO.observe($("#reserve"));

  const io = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
  }), { threshold: 0.12 });
  $$(".reveal, .kicker, .process__steps li, .artist__text > *, .faq details, .prep").forEach((el) => { el.classList.add("reveal"); io.observe(el); });

  $$("[data-wa]").forEach((a) => { a.href = waLink("Hi Tanya, I'd like to ask about makeup for an upcoming event."); a.target = "_blank"; a.rel = "noopener"; });
  if (CONFIG.instagram) $("#socialLinks").insertAdjacentHTML("afterbegin", `<a href="${esc(CONFIG.instagram)}" target="_blank" rel="noopener">Instagram</a>`);

  const now = new Date();
  $("#year").textContent = now.getFullYear();
  const m = now.getMonth();
  $("#season").textContent = (m >= 9 || m <= 1) ? `Wedding Season ${m >= 9 ? now.getFullYear() + "–" + String(now.getFullYear() + 1).slice(2) : now.getFullYear()}` : `The ${now.toLocaleString("en", { month: "long" })} Issue`;
}

renderPackages();
renderGallery();
wireForm();
wireChrome();

const pre = new URLSearchParams(location.search).get("package");
if (pre) choosePackage(pre, false);
update();
