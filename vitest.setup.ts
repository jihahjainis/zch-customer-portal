import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// @testing-library/react's automatic cleanup relies on a global `afterEach`
// (as Jest provides); Vitest only exposes one when `test.globals: true` is
// set, which we don't use, so register it explicitly instead.
afterEach(() => {
  cleanup();
});
