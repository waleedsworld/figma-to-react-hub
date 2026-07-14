import { describe, it, expect } from "vitest";
import { reducer } from "./use-toast";

// The reducer is a pure function, so we can exercise it directly.
type State = ReturnType<typeof reducer>;

const emptyState: State = { toasts: [] };

const makeToast = (id: string) => ({ id, open: true, title: `t-${id}` });

describe("use-toast reducer", () => {
  it("adds a toast", () => {
    const next = reducer(emptyState, { type: "ADD_TOAST", toast: makeToast("1") });
    expect(next.toasts).toHaveLength(1);
    expect(next.toasts[0].id).toBe("1");
  });

  it("enforces the toast limit of one, keeping the newest", () => {
    let state = reducer(emptyState, { type: "ADD_TOAST", toast: makeToast("1") });
    state = reducer(state, { type: "ADD_TOAST", toast: makeToast("2") });
    expect(state.toasts).toHaveLength(1);
    expect(state.toasts[0].id).toBe("2");
  });

  it("updates fields of a matching toast", () => {
    const state = reducer(emptyState, { type: "ADD_TOAST", toast: makeToast("1") });
    const next = reducer(state, {
      type: "UPDATE_TOAST",
      toast: { id: "1", title: "changed" },
    });
    expect(next.toasts[0].title).toBe("changed");
  });

  it("marks a toast closed on dismiss without removing it", () => {
    const state = reducer(emptyState, { type: "ADD_TOAST", toast: makeToast("1") });
    const next = reducer(state, { type: "DISMISS_TOAST", toastId: "1" });
    expect(next.toasts).toHaveLength(1);
    expect(next.toasts[0].open).toBe(false);
  });

  it("removes a specific toast", () => {
    const state = reducer(emptyState, { type: "ADD_TOAST", toast: makeToast("1") });
    const next = reducer(state, { type: "REMOVE_TOAST", toastId: "1" });
    expect(next.toasts).toHaveLength(0);
  });

  it("clears all toasts when REMOVE_TOAST has no id", () => {
    const state = reducer(emptyState, { type: "ADD_TOAST", toast: makeToast("1") });
    const next = reducer(state, { type: "REMOVE_TOAST", toastId: undefined });
    expect(next.toasts).toHaveLength(0);
  });
});
