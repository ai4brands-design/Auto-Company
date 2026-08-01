"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { OFFER_ID, ISSUE_ENDPOINT, ALLOWED, buildIntent, buildIssueText, buildIssueUrl } = require("../intent.js");

const validInput = Object.freeze({
  role: "Founder",
  team_size_band: "2–5",
  incident_category: "Unexpected volume",
  price_acknowledged: true,
  public_acknowledged: true
});

test("builds the frozen bounded intent contract", () => {
  const intent = buildIntent(validInput);
  assert.deepEqual(intent, {
    schema_version: 1,
    signal_type: "PUBLIC_PURCHASE_INTENT",
    offer_id: "ASIK-FOUNDING-01",
    price: { amount_minor: 4900, currency: "USD" },
    selection: { role: "Founder", team_size_band: "2–5", incident_category: "Unexpected volume" },
    acknowledgments: { price_accepted: true, public_issue_no_sensitive_data: true },
    status: "INTENT_NOT_PAYMENT"
  });
  assert.equal(OFFER_ID, "ASIK-FOUNDING-01");
});

test("rejects missing acknowledgments and all non-allowlisted values", () => {
  for (const key of ["price_acknowledged", "public_acknowledged"]) {
    assert.throws(() => buildIntent({ ...validInput, [key]: false }), /acknowledgments/);
  }
  for (const key of ["role", "team_size_band", "incident_category"]) {
    assert.throws(() => buildIntent({ ...validInput, [key]: "free text or injected data" }), new RegExp(`Invalid ${key}`));
  }
  assert.deepEqual(Object.keys(ALLOWED).sort(), ["incident_category", "role", "team_size_band"]);
});

test("constructs only the expected GitHub new-issue destination", () => {
  const intent = buildIntent(validInput);
  const result = new URL(buildIssueUrl(intent));
  assert.equal(ISSUE_ENDPOINT, "https://github.com/MaxMiksa/Auto-Company/issues/new");
  assert.equal(result.protocol, "https:");
  assert.equal(result.hostname, "github.com");
  assert.equal(result.pathname, "/MaxMiksa/Auto-Company/issues/new");
  assert.equal(result.searchParams.get("title"), "PURCHASE INTENT — ASIK-FOUNDING-01 — USD 49");
  assert.equal(result.searchParams.get("body"), buildIssueText(intent));
});

test("issue copy is explicit about price, public status, and non-payment", () => {
  const text = buildIssueText(buildIntent(validInput));
  for (const required of [
    "ASIK-FOUNDING-01",
    "USD 49 one time",
    "PUBLIC PURCHASE INTENT / NOT PAYMENT / NO DATA",
    "not a payment",
    "usage, billing, customer, account, project, invoice, credential, screenshot, export, log"
  ]) assert.match(text, new RegExp(required.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"));
});

test("rejects an object that is not the built contract", () => {
  assert.throws(() => buildIssueText({ offer_id: OFFER_ID, status: "PAID" }), /Invalid intent contract/);
});
