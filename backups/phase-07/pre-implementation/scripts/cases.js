/* Renders the case index from data/cases.js. */
(function () {
  "use strict";

  const caseList = document.getElementById("case-list-content");
  const cases = window.WitnessCaseData;

  if (!caseList || !Array.isArray(cases)) {
    return;
  }

  caseList.replaceChildren();

  cases.forEach(function (caseFile) {
    const row = document.createElement("article");
    row.className = "case-row";

    const details = document.createElement("div");
    details.className = "case-details";

    const number = document.createElement("span");
    number.className = "case-number";
    number.textContent = caseFile.number;

    const text = document.createElement("div");
    text.className = "case-text";

    const title = document.createElement("h2");
    title.textContent = caseFile.title;

    const subtitle = document.createElement("p");
    subtitle.className = "case-subtitle";
    subtitle.textContent = caseFile.subtitle;

    const summary = document.createElement("p");
    summary.className = "case-summary";
    summary.textContent = caseFile.summary;

    const status = document.createElement("span");
    status.className = "case-status";
    status.textContent = caseFile.statusLabel;

    text.append(title, subtitle, summary);
    details.append(number, text);
    row.append(details, status);
    caseList.append(row);
  });
})();
