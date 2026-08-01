(function attachIntentKit(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ASIKIntent = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createIntentKit() {
  "use strict";

  const OFFER_ID = "ASIK-FOUNDING-01";
  const ISSUE_ENDPOINT = "https://github.com/MaxMiksa/Auto-Company/issues/new";
  const ALLOWED = Object.freeze({
    role: Object.freeze(["Founder", "CTO", "Engineer", "Operations"]),
    team_size_band: Object.freeze(["2–5", "6–10", "11–20"]),
    incident_category: Object.freeze([
      "Unexpected volume",
      "Retry or agent loop",
      "Model or routing change",
      "Unknown cost driver",
      "No incident yet"
    ])
  });

  function assertAllowed(field, value) {
    if (!ALLOWED[field] || !ALLOWED[field].includes(value)) {
      throw new TypeError(`Invalid ${field}`);
    }
    return value;
  }

  function buildIntent(input) {
    if (!input || input.price_acknowledged !== true || input.public_acknowledged !== true) {
      throw new TypeError("Both acknowledgments are required");
    }

    return Object.freeze({
      schema_version: 1,
      signal_type: "PUBLIC_PURCHASE_INTENT",
      offer_id: OFFER_ID,
      price: Object.freeze({ amount_minor: 4900, currency: "USD" }),
      selection: Object.freeze({
        role: assertAllowed("role", input.role),
        team_size_band: assertAllowed("team_size_band", input.team_size_band),
        incident_category: assertAllowed("incident_category", input.incident_category)
      }),
      acknowledgments: Object.freeze({
        price_accepted: true,
        public_issue_no_sensitive_data: true
      }),
      status: "INTENT_NOT_PAYMENT"
    });
  }

  function buildIssueText(intent) {
    if (!intent || intent.offer_id !== OFFER_ID || intent.status !== "INTENT_NOT_PAYMENT") {
      throw new TypeError("Invalid intent contract");
    }

    return [
      "## Public purchase intent",
      "",
      `- Offer: ${intent.offer_id}`,
      "- Product: AI Spend Incident Kit",
      "- Price accepted: USD 49 one time",
      `- Role: ${intent.selection.role}`,
      `- Team size: ${intent.selection.team_size_band}`,
      `- Cost-incident category: ${intent.selection.incident_category}`,
      "",
      "I intend to buy this founding edition for USD 49 if it is delivered as described.",
      "",
      "This public issue is a purchase intent, not a payment, order, invoice, user account, endorsement, or assurance request.",
      "",
      "I have not included and will not include usage, billing, customer, account, project, invoice, credential, screenshot, export, log, or other sensitive data.",
      "",
      "`PUBLIC PURCHASE INTENT / NOT PAYMENT / NO DATA`"
    ].join("\n");
  }

  function buildIssueUrl(intent) {
    const url = new URL(ISSUE_ENDPOINT);
    url.searchParams.set("title", `PURCHASE INTENT — ${OFFER_ID} — USD 49`);
    url.searchParams.set("body", buildIssueText(intent));
    return url.toString();
  }

  function bindBrowser() {
    if (typeof document === "undefined") return;
    const form = document.getElementById("intent-form");
    if (!form) return;

    const error = document.getElementById("form-error");
    const prepared = document.getElementById("prepared-intent");
    const preview = document.getElementById("intent-preview");
    const githubLink = document.getElementById("github-intent-link");
    const copyButton = document.getElementById("copy-intent");
    const status = document.getElementById("action-status");
    let issueText = "";

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      error.hidden = true;
      prepared.hidden = true;

      try {
        const intent = buildIntent({
          role: document.getElementById("role").value,
          team_size_band: document.getElementById("team-size").value,
          incident_category: document.getElementById("incident-category").value,
          price_acknowledged: document.getElementById("price-ack").checked,
          public_acknowledged: document.getElementById("public-ack").checked
        });
        issueText = buildIssueText(intent);
        preview.textContent = issueText;
        githubLink.href = buildIssueUrl(intent);
        prepared.hidden = false;
        status.textContent = "Prepared locally. Nothing has been posted.";
        prepared.scrollIntoView({ behavior: "smooth", block: "start" });
      } catch (caught) {
        error.textContent = "Choose all three bounded fields and accept both acknowledgments.";
        error.hidden = false;
      }
    });

    copyButton.addEventListener("click", async () => {
      if (!issueText) return;
      try {
        await navigator.clipboard.writeText(issueText);
        status.textContent = "Copied. A copy is not a submitted intent.";
      } catch (caught) {
        status.textContent = "Copy was blocked by the browser. Select the preview text manually.";
      }
    });
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bindBrowser);
    else bindBrowser();
  }

  return Object.freeze({ OFFER_ID, ISSUE_ENDPOINT, ALLOWED, buildIntent, buildIssueText, buildIssueUrl });
});
