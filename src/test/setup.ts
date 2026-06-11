import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// Unmount React trees rendered during a test so component tests stay isolated.
afterEach(() => {
  cleanup();
});
