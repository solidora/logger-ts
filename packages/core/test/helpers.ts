import type { LogLevel } from "../src/index.ts";

export const levels = ["error", "warn", "info", "debug", "trace"] as const;

/** The method declaring the callback of each level. */
export const setters: Readonly<
  Record<LogLevel, "withError" | "withWarn" | "withInfo" | "withDebug" | "withTrace">
> = {
  error: "withError",
  warn: "withWarn",
  info: "withInfo",
  debug: "withDebug",
  trace: "withTrace",
};
