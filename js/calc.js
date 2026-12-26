// BMI, daily energy and macros. Nothing typed here leaves the page.
{
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
let U = "us", m = [50, 20, 30], own = false;
const v = (s) => { const e = $(s), x = parseFloat(e.value); return x >= +e.min && x <= +e.max ? x : NaN; };
const body = () => U === "us" ? { h: (v("#c-ft") * 12 + (v("#c-in") || 0)) * 2.54, w: v("#c-lb") * 0.45359237 } : { h: v("#c-cm"), w: v("#c-kg") };
const EER = { m: [[753.07, 10.83, 6.5, 14.1], [581.47, 10.83, 8.3, 14.94], [1004.82, 10.83, 6.52, 15.91], [-517.88, 10.83, 15.61, 19.11]], f: [[584.9, 7.01, 5.72, 11.71], [575.77, 7.01, 6.6, 12.14], [710.25, 7.01, 6.54, 12.34], [511.83, 7.01, 9.07, 12.56]] };
function draw() {
  const { h, w } = body(), ok = h > 0 && w > 0, b = ok ? w / (h / 100) ** 2 : NaN, bo = $("#bmi-out"), eo = $("#e-out"), mo = $("#m-out");
  if (!ok) { bo.innerHTML = eo.innerHTML = "<p>Fill in your height and weight to see this.</p>"; }
  else {
    const r = Math.round(b * 10) / 10, g = r < 18.5 ? "Underweight" : r < 25 ? "Healthy weight" : r < 30 ? "Overweight" : "Obesity", pos = Math.min(98, Math.max(2, (r - 15) / 25 * 100));
    bo.innerHTML = `<p class="big">${r.toFixed(1)}</p><p><b>CDC group: ${g.toLowerCase()}</b></p><div class="bbar" aria-hidden="true"><i style="width:14%"></i><i style="width:26%"></i><i style="width:20%"></i><i style="width:40%"></i><u style="left:${pos}%"></u></div>` + (r < 18.5 ? "<p>This is low for an adult. It's worth seeing a doctor, especially if you've lost weight without meaning to.</p>" : "");
    const age = v("#e-age");
    if (!(age >= 19)) eo.innerHTML = "<p>This one is for adults aged 19 and over.</p>";
    else if (r < 18.5) eo.innerHTML = "<p>We don't show a number here when BMI is under 18.5. A doctor or dietitian can work out what you need.</p>";
    else { const c = EER[$("#e-sex").value][+$("#e-act").value], e = Math.round((c[0] - c[1] * age + c[2] * h + c[3] * w) / 50) * 50; eo.innerHTML = `<p class="big">about ${e.toLocaleString("en-US")}</p><p><b>calories a day to stay the same weight</b></p><p>Want to change your weight? Go slowly. Steady changes are easier to keep, and strength training helps you hold on to muscle.</p>`; if (!own) $("#m-cal").value = Math.min(6000, Math.max(1500, e)); }
  }
  const c = v("#m-cal"); mo.innerHTML = c ? [["Carbs", m[0], 4], ["Protein", m[1], 4], ["Fat", m[2], 9]].map(([n, p, k]) => `<div class="mrow"><b>${n}</b><span><i style="width:${p}%"></i></span><em>${Math.round(c * p / 100 / k / 5) * 5} g</em></div>`).join("") : "<p>Type a daily total between 1,500 and 6,000.</p>";
}
$$("[data-u]").forEach((b) => (b.onclick = () => { const { h, w } = body(); U = b.dataset.u; $$("[data-u]").forEach((x) => x.setAttribute("aria-pressed", x === b)); $$(".us").forEach((x) => (x.hidden = U !== "us")); $$(".tf.m").forEach((x) => (x.hidden = U !== "m"));
  if (h > 0 && w > 0) { if (U === "m") { $("#c-cm").value = Math.round(h); $("#c-kg").value = Math.round(w * 10) / 10; } else { const t = Math.round(h / 2.54 * 2) / 2; $("#c-ft").value = Math.floor(t / 12); $("#c-in").value = t % 12; $("#c-lb").value = Math.round(w / 0.45359237 * 2) / 2; } } draw(); }));
$$("[data-m]").forEach((b) => (b.onclick = () => { m = b.dataset.m.split(",").map(Number); $$("[data-m]").forEach((x) => x.setAttribute("aria-pressed", x === b)); draw(); }));
$("#m-cal").addEventListener("input", () => (own = true));
$$(".cgrid input,.cgrid select").forEach((e) => e.addEventListener("input", draw)); draw();
if (window.MCKS_UNITS === "metric") $('[data-u="m"]').click();
}
