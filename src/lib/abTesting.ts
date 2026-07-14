// Lightweight, dependency-free A/B testing harness.
//
// The design goals are:
//   - Deterministic assignment: a given visitor always lands in the same
//     variant for a given experiment (stable across reloads and route changes).
//   - Zero network dependencies: assignment is computed locally from a hashed
//     visitor id, so experiments work even before the backend is reachable.
//   - Pluggable analytics: exposure/conversion events are forwarded to a sink
//     you provide (defaults to `console` in dev, no-op in prod), so you can
//     wire it to whatever telemetry backend you already run.
//
// Nothing here talks to `VITE_BASE_URL` directly; keeping the harness transport
// agnostic means it can sit in front of any events endpoint later.

const VISITOR_STORAGE_KEY = "ab.visitorId";
const ASSIGNMENT_STORAGE_KEY = "ab.assignments";

/** Weighted variant. `weight` defaults to 1 when omitted. */
export interface ExperimentVariant {
  /** Stable identifier stored and reported for this arm (e.g. "control"). */
  id: string;
  /** Relative traffic weight. Higher means more visitors land here. */
  weight?: number;
}

export interface ExperimentConfig {
  /** Stable experiment key, unique per experiment. */
  id: string;
  /** Two or more variants. The first is treated as the control. */
  variants: ExperimentVariant[];
}

/** A single analytics event emitted by the harness. */
export interface AbEvent {
  type: "exposure" | "conversion";
  experimentId: string;
  variantId: string;
  visitorId: string;
  /** Free-form metric name for conversions (e.g. "signup"). */
  metric?: string;
  /** Optional numeric value for conversions (e.g. revenue). */
  value?: number;
  timestamp: number;
}

/** Anything that can receive harness events. */
export type AbEventSink = (event: AbEvent) => void;

const isBrowser = typeof window !== "undefined" && typeof window.localStorage !== "undefined";

/**
 * Deterministic string hash (FNV-1a 32-bit). Small, fast, and stable across
 * runtimes — good enough to bucket visitors without pulling in a crypto lib.
 */
export const hashString = (input: string): number => {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    // 32-bit FNV prime multiply, kept in range via Math.imul.
    hash = Math.imul(hash, 0x01000193);
  }
  // Coerce to an unsigned 32-bit integer.
  return hash >>> 0;
};

const randomId = (): string => {
  const cryptoObj = typeof globalThis !== "undefined" ? globalThis.crypto : undefined;
  if (cryptoObj && typeof cryptoObj.randomUUID === "function") {
    return cryptoObj.randomUUID();
  }
  // Fallback for environments without crypto.randomUUID.
  return `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
};

/**
 * Return a stable per-visitor id, creating and persisting one on first use.
 * Falls back to an ephemeral id when storage is unavailable (SSR, private mode).
 */
export const getVisitorId = (): string => {
  if (!isBrowser) return "anonymous";
  try {
    const existing = window.localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing) return existing;
    const created = randomId();
    window.localStorage.setItem(VISITOR_STORAGE_KEY, created);
    return created;
  } catch {
    return "anonymous";
  }
};

type AssignmentMap = Record<string, string>;

const readAssignments = (): AssignmentMap => {
  if (!isBrowser) return {};
  try {
    const raw = window.localStorage.getItem(ASSIGNMENT_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AssignmentMap) : {};
  } catch {
    return {};
  }
};

const writeAssignment = (experimentId: string, variantId: string): void => {
  if (!isBrowser) return;
  try {
    const next = { ...readAssignments(), [experimentId]: variantId };
    window.localStorage.setItem(ASSIGNMENT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage is best-effort; assignment stays deterministic without it.
  }
};

/**
 * Compute (or recall) the variant for a visitor + experiment.
 *
 * Assignment is deterministic: we hash `experimentId:visitorId` into the
 * cumulative weight range, so the same pair always resolves to the same arm.
 * A previously stored assignment wins, which keeps a visitor stable even if the
 * variant weights are later re-tuned.
 */
export const assignVariant = (
  experiment: ExperimentConfig,
  visitorId: string = getVisitorId(),
): string => {
  const { id: experimentId, variants } = experiment;
  if (variants.length === 0) {
    throw new Error(`Experiment "${experimentId}" declares no variants.`);
  }

  const stored = readAssignments()[experimentId];
  if (stored && variants.some((v) => v.id === stored)) {
    return stored;
  }

  const totalWeight = variants.reduce((sum, v) => sum + (v.weight ?? 1), 0);
  const bucket = (hashString(`${experimentId}:${visitorId}`) / 0xffffffff) * totalWeight;

  let cumulative = 0;
  let chosen = variants[variants.length - 1].id;
  for (const variant of variants) {
    cumulative += variant.weight ?? 1;
    if (bucket < cumulative) {
      chosen = variant.id;
      break;
    }
  }

  writeAssignment(experimentId, chosen);
  return chosen;
};

const defaultSink: AbEventSink = (event) => {
  if (import.meta.env.DEV) {
    console.info("[ab]", event.type, event.experimentId, "->", event.variantId, event);
  }
};

let activeSink: AbEventSink = defaultSink;

/**
 * Replace the analytics sink. Call once at startup to forward events to your
 * telemetry backend; pass nothing to restore the console/no-op default.
 */
export const setAbEventSink = (sink?: AbEventSink): void => {
  activeSink = sink ?? defaultSink;
};

const emit = (event: AbEvent): void => {
  try {
    activeSink(event);
  } catch {
    // A misbehaving sink must never break the app it is measuring.
  }
};

/** Record that a visitor was shown a given variant. */
export const trackExposure = (
  experimentId: string,
  variantId: string,
  visitorId: string = getVisitorId(),
): void => {
  emit({ type: "exposure", experimentId, variantId, visitorId, timestamp: Date.now() });
};

/** Record a conversion (goal completion) attributed to the visitor's variant. */
export const trackConversion = (
  experimentId: string,
  variantId: string,
  metric?: string,
  value?: number,
  visitorId: string = getVisitorId(),
): void => {
  emit({
    type: "conversion",
    experimentId,
    variantId,
    visitorId,
    metric,
    value,
    timestamp: Date.now(),
  });
};

/** Clear all stored assignments (useful for QA / forcing re-bucketing). */
export const resetAssignments = (): void => {
  if (!isBrowser) return;
  try {
    window.localStorage.removeItem(ASSIGNMENT_STORAGE_KEY);
  } catch {
    // no-op
  }
};
