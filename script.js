const periods = {
june: { label: "Июнь", warm: 92, hot: 9 },
july: { label: "Июль", warm: 127, hot: 14 },
august: { label: "Август", warm: 176, hot: 18 }
};
const periodOrder = ["june", "july", "august"];
const funnels = {
warm: { baseLabel: "тёплых контактов", dailyLabel: "тёплых контактов в день", stages: [["Начали диалог", 64], ["Оформили заказ или внесли деньги", 18], ["Полностью оплатили за 14 дней", 7]] },
hot: { baseLabel: "горячих заявок", dailyLabel: "горячих заявок в день", stages: [["Начали диалог", 82], ["Оформили заказ или внесли деньги", 61], ["Полностью оплатили за 14 дней", 43]] }
};
let currentPeriod = "august";
let currentFunnel = "warm";
let lastOpener = null;
const modal = document.getElementById("recModal");
const closeRecBtn = document.getElementById("closeRec");
function fmtNum(value, digits = 0) {
return value.toLocaleString("ru-RU", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
function deltaText(current, previous) {
return "+" + fmtNum((current - previous) / previous * 100) + "% к предыдущему месяцу";
}
function renderFunnel() {
const period = periods[currentPeriod];
const funnel = funnels[currentFunnel];
const daily = currentFunnel === "warm" ? period.warm : period.hot;
const finalPercent = funnel.stages[funnel.stages.length - 1][1];
document.getElementById("funnelNote").textContent = "Из 100 " + funnel.baseLabel + " полностью оплачивают за 14 дней " + finalPercent + ". Значения в день пересчитаны для выбранного периода: " + period.label.toLowerCase() + ".";
document.getElementById("funnelStages").innerHTML = funnel.stages.map(function (stage, index) {
const perDay = daily * stage[1] / 100;
const rowClass = index === funnel.stages.length - 1 ? "funnel-row is-final" : "funnel-row";
return '<div class="' + rowClass + '"><div class="funnel-row-head"><p class="funnel-stage">' + stage[0] + '</p><p class="funnel-values"><span class="funnel-percent">' + stage[1] + '%</span><span class="funnel-per-day">≈ ' + fmtNum(perDay, 1) + ' в день</span></p></div><div class="funnel-bar"><div class="funnel-fill" style="width:' + stage[1] + '%"></div></div></div>';
}).join("");
document.getElementById("funnelPerDay").textContent = "Абсолют в день для периода «" + period.label + "»: " + fmtNum(daily) + " " + funnel.dailyLabel + " × процент этапа. Полосы отображают долю из 100 " + funnel.baseLabel + ".";
}
function updatePeriod(key) {
currentPeriod = key;
const period = periods[key];
const index = periodOrder.indexOf(key);
const previous = index > 0 ? periods[periodOrder[index - 1]] : null;
const june = periods.june;
document.querySelectorAll("[data-period-btn]").forEach(function (btn) {
const isActive = btn.dataset.periodBtn === key;
btn.classList.toggle("is-active", isActive);
btn.setAttribute("aria-pressed", String(isActive));
});
document.querySelectorAll("[data-chart-month]").forEach(function (col) {
col.classList.toggle("is-active", col.dataset.chartMonth === key);
});
document.getElementById("kpiWarm").textContent = fmtNum(period.warm);
document.getElementById("kpiHot").textContent = fmtNum(period.hot);
document.getElementById("kpiWarmDelta").textContent = previous ? deltaText(period.warm, previous.warm) : "базовый месяц периода";
document.getElementById("kpiHotDelta").textContent = previous ? deltaText(period.hot, previous.hot) : "базовый месяц периода";
document.getElementById("kpiRatio").textContent = fmtNum(period.warm / period.hot, 1);
document.getElementById("kpiHotShare").textContent = fmtNum(period.hot / period.warm * 100, 1) + "%";
document.getElementById("kpiPeriodNote").textContent = index === 0 ? "точка отсчёта лета" : "+" + fmtNum((period.warm - june.warm) / june.warm * 100) + "% тёплых контактов к июню";
renderFunnel();
}
function updateFunnel(key) {
currentFunnel = key;
document.querySelectorAll("[data-funnel-btn]").forEach(function (btn) {
const isActive = btn.dataset.funnelBtn === key;
btn.classList.toggle("is-active", isActive);
btn.setAttribute("aria-pressed", String(isActive));
});
renderFunnel();
}
function updateStaff() {
const range = document.getElementById("shiftRange");
const count = Number(range.value);
const needed = 48 / 7;
let status = "reserve";
let statusLabel = "Резерв";
let hint = "Выше расчётных 7 в смене: появляется запас на вечерний пик 18:30–22:30, болезни и двухдневные пики запусков.";
if (count < 7) {
status = "deficit";
statusLabel = "Дефицит";
hint = "Не хватает " + fmtNum(needed - count, 1) + " менеджера до расчётных 6,9 в смене — полезная нагрузка на человека выше сменной нормы в 7 часов.";
} else if (count <= 8) {
status = "balance";
statusLabel = "Баланс";
hint = count === 7 ? "Расчётная потребность — 6,9 менеджера в смене, поэтому 7 человек дают баланс почти без запаса на пики." : "Баланс с небольшим запасом: нагрузка ещё укладывается в смену, но пики запуска потребуют усиленных смен.";
}
const badge = document.getElementById("shiftStatus");
badge.textContent = statusLabel;
badge.className = "status-badge status-" + status;
document.getElementById("scenarioCard").className = "staff-card scenario-card is-" + status;
document.getElementById("shiftValue").textContent = fmtNum(count);
document.getElementById("shiftRangeValue").textContent = fmtNum(count);
document.getElementById("loadHours").textContent = fmtNum(48 / count, 1) + " ч";
document.getElementById("loadCalls").textContent = fmtNum(Math.round(96 * 9.2 / count));
document.getElementById("loadMessages").textContent = fmtNum(Math.round(118 * 9.2 / count));
document.getElementById("loadPhone").textContent = fmtNum(Math.round(128 * 9.2 / count)) + " мин";
document.getElementById("shiftHint").textContent = hint;
}
function openRecommendation(opener) {
lastOpener = opener;
modal.hidden = false;
closeRecBtn.focus();
}
function closeRecommendation() {
modal.hidden = true;
if (lastOpener) lastOpener.focus();
}
document.querySelectorAll("[data-period-btn]").forEach(function (btn) {
btn.addEventListener("click", function () { updatePeriod(btn.dataset.periodBtn); });
});
document.querySelectorAll("[data-funnel-btn]").forEach(function (btn) {
btn.addEventListener("click", function () { updateFunnel(btn.dataset.funnelBtn); });
});
document.getElementById("shiftRange").addEventListener("input", updateStaff);
document.querySelectorAll("[data-open-rec]").forEach(function (btn) {
btn.addEventListener("click", function () { openRecommendation(btn); });
});
closeRecBtn.addEventListener("click", closeRecommendation);
modal.addEventListener("click", function (event) {
if (event.target === modal) closeRecommendation();
});
document.addEventListener("keydown", function (event) {
if (event.key === "Escape" && !modal.hidden) closeRecommendation();
});
updatePeriod(currentPeriod);
updateStaff();
