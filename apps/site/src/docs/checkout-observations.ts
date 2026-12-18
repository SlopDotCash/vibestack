import { createHash } from "node:crypto";
import path from "node:path";
import type { CheckoutReference } from "./checkout.ts";
import { order } from "./checkout-context.ts";

export interface RunEvidence {
  traces: number;
  definitions: number;
  model: number;
  ledger: number;
  scope: { model: string; ledger: string };
  qa: string;
  cases: string[];
  observations: { cents: number; decision: string; paid: number }[];
}

export const checksum = (value: unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex");

function requireEvidence(ok: unknown, message: string): asserts ok {
  if (!ok) throw new Error("Invalid checkout evidence for " + message);
}

function record(input: unknown): Record<string, unknown> {
  requireEvidence(input && typeof input === "object" && !Array.isArray(input), "record");
  return input as Record<string, unknown>;
}

function rows(input: unknown) {
  requireEvidence(Array.isArray(input) && input.length > 0, "records");
  return input.map(record);
}

function only<T>(items: T[], context: string) {
  requireEvidence(items.length === 1, context);
  return items[0];
}

function results(report: unknown, root: string, owner: "test" | "deploy") {
  const data = record(report);
  requireEvidence(data.success === true && data.numPendingTests === 0 && data.numTodoTests === 0 &&
    data.numFailedTests === 0 && data.numTotalTests === data.numPassedTests, "test totals");
  const cases = rows(data.testResults).flatMap((suite) => {
    requireEvidence(suite.status === "passed" && typeof suite.name === "string", "test file");
    const file = path.relative(root, suite.name).split(path.sep).join("/");
    const roots = owner === "test" ? ["test", ".cache/generated/tests"] : ["deploy"];
    requireEvidence(roots.some((dir) => file.startsWith(order + "/" + dir + "/")), "test owner");
    return rows(suite.assertionResults).map(({ status, title }) => {
      requireEvidence(status === "passed" && typeof title === "string" && title.length, "test outcome");
      return { title, file };
    });
  });
  requireEvidence(cases.length === data.numPassedTests, "test count");
  return cases;
}

function verifyReplay(reference: CheckoutReference, observations: Record<string, unknown>[]) {
  const settle = reference.balanceLimit === "is at most";
  const expected = [[0, "Refused", 4], [5, "Pending", 9], [6, settle ? "Paid" : "Refused", settle ? 10 : 4], [7, "Refused", 4]];
  requireEvidence(observations.length === expected.length && observations.every(({ cents, decision, paid }, i) =>
    cents === expected[i][0] && decision === expected[i][1] && paid === expected[i][2]), "typed payment replay");
}

function verifiedScope(input: unknown) {
  const { model, ledger } = record(input);
  requireEvidence(model === "bounded simulation separately checks leadsToReleased with fairness release=weak", "release simulation scope");
  requireEvidence(ledger === "JavaScript array inputs have length at most 4294967295", "ledger proof scope");
  return { model, ledger };
}

export function checkoutMeasurements(input: unknown, assumptions: string[]) {
  const check = record(input);
  const checked = rows(check.results);
  requireEvidence(check.ok === true && check.next === "all green" && checked.every((item) => item.ok === true), "frozen check");
  const summary = (stage: string, where: string) => {
    const row = only(checked.filter((item) => item.stage === stage && item.where === where), where);
    requireEvidence(typeof row.summary === "string", stage + " in " + where);
    return row.summary;
  };
  const measurement = (stage: string, where: string, pattern: RegExp) => {
    const match = summary(stage, where).match(pattern);
    requireEvidence(match, stage + " in " + where);
    return match.slice(1);
  };
  const [traces, definitions] = measurement("replay", "spec/index.md", /^generated TypeScript agrees with Quint on ([1-9]\d*) traces: every state, every law, and ([1-9]\d*) definitions evaluated on them$/);
  const [model, temporal] = measurement("proof", "index.ts", /^index\.ts: all ([1-9]\d*) obligations proved for all states and inputs · (.+)$/);
  const [ledger, conditions, arithmetic] = measurement("proof", "src-ledger.ts", /^src-ledger\.ts: all ([1-9]\d*) obligations proved for all states and inputs, under ([1-9]\d*) \/\/@ requires that its unverified callers must meet · (.+)$/);
  const scope = verifiedScope({ model: temporal, ledger: arithmetic });
  const simulation = summary("always", "spec/index.md").split(" · ");
  requireEvidence(/^no rule broken in [1-9]\d* simulated traces, and no fair run that stops or loops in [1-9]\d* of them breaks a `leadsTo` rule \(\d+ loops found\)$/.test(simulation[0]) &&
    /^bounded simulation, up to [1-9]\d* steps, seed \d+$/.test(simulation[1]) &&
    simulation[2] === "fairness release=weak" && simulation[3] === "deadlines leadsToReleased=1" &&
    simulation[4] === "sampled choices accessValues, formValues" && simulation.length === 5, "release simulation");
  requireEvidence(Number(conditions) === assumptions.filter((item) => item.includes(" requires ")).length, "ledger preconditions");
  return { traces: Number(traces), definitions: Number(definitions), model: Number(model), ledger: Number(ledger), scope };
}

export function observedCheckout(reference: CheckoutReference, root: string, run: {
  check: unknown; qa: unknown; app: unknown; worker: unknown; replay: unknown;
}): RunEvidence {
  const measurements = checkoutMeasurements(run.check, reference.assumptions);
  const qa = record(run.qa);
  const story = only(rows(qa.stories).filter((item) => item.id === reference.control.story), "story");
  const status = record(story.qa);
  const receipt = record(status.receipt);
  const fingerprint = status.fingerprint;
  requireEvidence(qa.ok === true && story.links === "linked" && status.status === "cached" &&
    receipt.status === "pass" && receipt.manual === false &&
    typeof fingerprint === "string" && /^[0-9a-f]{64}$/.test(fingerprint), "story receipt");
  const ran = [...results(run.app, root, "test"), ...results(run.worker, root, "deploy")];
  const cases = reference.tests.map(({ name, source }) => {
    only(ran.filter((test) => test.file === source.file && test.title === name), source.file + " / " + name);
    return checksum([source.file, name]);
  });
  const browser = only(reference.tests.filter((test) => test.name.startsWith("the primary Pay button ") &&
    test.source.file === order + "/deploy/worker.test.ts"), "browser observation");
  requireEvidence(reference.control.name === "Pay" && reference.control.variant === "primary" &&
    browser.related.includes("control"), "rendered variant");
  const observations = rows(run.replay).map(({ cents, allowed, paid, state }) => {
    requireEvidence(typeof cents === "number" && typeof allowed === "boolean" && typeof paid === "number" &&
      (state === "Pending" || state === "Paid") && paid === (allowed ? 4 + cents : 4) &&
      (state === "Paid") === (paid === 10), "boundary replay");
    return { cents, decision: allowed ? state : "Refused", paid };
  });
  verifyReplay(reference, observations);
  return { ...measurements, qa: fingerprint, cases, observations };
}

export function attestation(reference: CheckoutReference, revision: string, evidence: RunEvidence) {
  const context = checksum([revision, reference]);
  return { context, evidence, seal: checksum([context, evidence]) };
}

export function verifiedCheckout(reference: CheckoutReference, revision: string, input: unknown) {
  const claim = record(input);
  const data = record(claim.evidence);
  const expected = attestation(reference, revision, claim.evidence as RunEvidence);
  requireEvidence(claim.seal === expected.seal && claim.context === expected.context, "revision, sources or receipts");
  verifiedScope(data.scope);
  for (const name of ["traces", "definitions", "model", "ledger"]) {
    const n = data[name];
    requireEvidence(typeof n === "number" && Number.isSafeInteger(n) && n > 0, name);
  }
  requireEvidence(typeof data.qa === "string" && /^[0-9a-f]{64}$/.test(data.qa), "QA fingerprint");
  requireEvidence(checksum(data.cases) === checksum(reference.tests.map((test) => checksum([test.source.file, test.name]))), "test identities");
  verifyReplay(reference, rows(data.observations));
  return expected.evidence;
}
