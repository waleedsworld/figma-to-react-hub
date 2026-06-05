# A/B testing harness

A tiny, dependency-free harness for running client-side experiments. It gives a
visitor a **stable** variant per experiment, fires exposure/conversion events to
a pluggable sink, and needs no backend to work.

## Files

- `src/lib/abTesting.ts` — core logic: visitor id, deterministic assignment,
  event emission. Framework-agnostic and fully unit-testable.
- `src/hooks/use-ab-test.tsx` — React bindings: `AbTestProvider`, `useAbTest`,
  `useVisitorId`.

`AbTestProvider` is already mounted at the top of `src/App.tsx`.

## Usage

```tsx
import { useAbTest } from "@/hooks/use-ab-test";

function SignupCta() {
  const { variant, convert } = useAbTest({
    id: "cta-copy",
    variants: [{ id: "control" }, { id: "urgent", weight: 1 }],
  });

  return (
    <Button onClick={() => convert("cta_click")}>
      {variant === "urgent" ? "Start now — it's free" : "Get started"}
    </Button>
  );
}
```

- An **exposure** event fires once, the first time the component renders.
- Call `convert(metric?, value?)` when the visitor completes the goal.
- Variants may carry a relative `weight` (defaults to `1`); the first variant is
  treated as the control.

A live example ships on the landing page (`src/pages/client/ClientLogin.tsx`),
which A/B tests the hero headline under the `hero-headline` experiment and counts
sign-ups as the conversion.

## Assignment model

Assignment is deterministic: the harness hashes `experimentId:visitorId`
(FNV-1a) into the cumulative weight range, so the same visitor always lands in
the same arm across reloads. The chosen arm is also persisted in `localStorage`
so a visitor stays put even if variant weights are re-tuned later.

The visitor id is a random UUID stored in `localStorage`; it never leaves the
device unless your event sink sends it somewhere.

## Wiring analytics

By default events are logged to the console in dev and dropped in production.
Forward them to your telemetry backend by passing a `sink` to the provider:

```tsx
import { AbTestProvider } from "@/hooks/use-ab-test";

<AbTestProvider
  sink={(event) => {
    // e.g. POST to your events endpoint (see src/lib/api.ts)
    navigator.sendBeacon("/events/ab", JSON.stringify(event));
  }}
>
  {children}
</AbTestProvider>;
```

## QA helpers

- `resetAssignments()` clears stored assignments to force re-bucketing.
- `assignVariant(config, visitorId)` can be called directly with a fixed
  visitor id in tests to assert deterministic bucketing.
