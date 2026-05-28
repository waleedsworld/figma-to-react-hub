// React bindings for the A/B testing harness.
//
// `AbTestProvider` establishes the visitor id and (optionally) swaps the event
// sink. `useAbTest` resolves a variant, fires a one-time exposure event, and
// hands back a `convert` helper so components can report goals inline:
//
//   const { variant, convert } = useAbTest({
//     id: "cta-copy",
//     variants: [{ id: "control" }, { id: "urgent" }],
//   });
//   return <Button onClick={() => convert("cta_click")}>
//            {variant === "urgent" ? "Start now" : "Get started"}
//          </Button>;

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import {
  assignVariant,
  getVisitorId,
  setAbEventSink,
  trackConversion,
  trackExposure,
  type AbEventSink,
  type ExperimentConfig,
} from "@/lib/abTesting";

interface AbTestContextValue {
  visitorId: string;
}

const AbTestContext = createContext<AbTestContextValue | null>(null);

interface AbTestProviderProps {
  children: ReactNode;
  /** Optional analytics sink; forwards exposure/conversion events. */
  sink?: AbEventSink;
}

export const AbTestProvider = ({ children, sink }: AbTestProviderProps) => {
  const visitorId = useMemo(() => getVisitorId(), []);

  useEffect(() => {
    if (sink) {
      setAbEventSink(sink);
      return () => setAbEventSink(undefined);
    }
  }, [sink]);

  const value = useMemo<AbTestContextValue>(() => ({ visitorId }), [visitorId]);

  return <AbTestContext.Provider value={value}>{children}</AbTestContext.Provider>;
};

/** Access the current visitor id (falls back to a local id outside a provider). */
export const useVisitorId = (): string => {
  const ctx = useContext(AbTestContext);
  return ctx?.visitorId ?? getVisitorId();
};

export interface UseAbTestResult {
  /** The assigned variant id for this visitor. */
  variant: string;
  /** True while the (synchronous) assignment resolves — always false here, kept for API stability. */
  isReady: boolean;
  /** Report a conversion attributed to the assigned variant. */
  convert: (metric?: string, value?: number) => void;
}

/**
 * Resolve a variant for `experiment`, emit a single exposure event on first
 * render, and return a bound `convert` helper.
 */
export const useAbTest = (experiment: ExperimentConfig): UseAbTestResult => {
  const visitorId = useVisitorId();

  const variant = useMemo(
    () => assignVariant(experiment, visitorId),
    // Re-resolve only when the experiment identity or visitor changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [experiment.id, visitorId],
  );

  const exposedRef = useRef(false);
  useEffect(() => {
    if (exposedRef.current) return;
    exposedRef.current = true;
    trackExposure(experiment.id, variant, visitorId);
  }, [experiment.id, variant, visitorId]);

  const convert = (metric?: string, value?: number) =>
    trackConversion(experiment.id, variant, metric, value, visitorId);

  return { variant, isReady: true, convert };
};
