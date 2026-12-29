import type { LogLevel } from "./types.ts";

/** Every level, from the most serious to the most detailed. */
export const logLevels: readonly LogLevel[] = Object.freeze([
  "error",
  "warn",
  "info",
  "debug",
  "trace",
]);

const describe = (value: unknown): string =>
  typeof value === "string" ? JSON.stringify(value) : String(value);

/** @throws {TypeError} If `level` is not a log level. */
export function assertLevel(method: string, level: unknown): asserts level is LogLevel {
  if (!logLevels.includes(level as LogLevel)) {
    throw new TypeError(
      `${method} takes "error", "warn", "info", "debug" or "trace", not ${describe(level)}`,
    );
  }
}

/** @throws {TypeError} If `callback` is not a function. */
export function assertCallback(method: string, callback: unknown): void {
  if (typeof callback !== "function") {
    throw new TypeError(`${method} takes a function, not ${describe(callback)}`);
  }
}

/**
 * Runs the function given to `mode` on `options`, which it must return.
 * @throws {TypeError} If `configure` is not a function, or returns something else.
 */
export function configureWith(
  mode: string,
  configure: unknown,
  options: object,
  example: string,
): void {
  if (typeof configure !== "function") {
    throw new TypeError(`${mode} takes a function, e.g. ${example}`);
  }
  if (configure(options) !== options) {
    throw new TypeError(`${mode} needs its function to return what it was given, e.g. ${example}`);
  }
}
