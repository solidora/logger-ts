/**
 * Deterministic logger providers: they print nothing, and keep what was logged for a test to read.
 * @module
 */
export { createDeterministicLoggerProvider as createLoggerProvider } from "./deterministic-builder.ts";
export type {
  IArrangedLoggerOptions,
  IArrangedLoggerProviderBuilder,
  IDeterministicLoggerProvider,
  IDeterministicLoggerProviderBuilder,
  ILogEntry,
} from "./deterministic-builder.ts";
export type * from "./types.ts";
