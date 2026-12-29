import { LogCallbackOptions } from "./log-callback-options.ts";
import { createLogger } from "./logger.ts";
import type { ILogCallbackSetter, ILoggerProvider, LogLevel } from "./types.ts";
import { configureWith } from "./validation.ts";

/** A message that was logged. */
export interface ILogEntry {
  /** The level it was logged at, whether through its own method or `log()`. */
  readonly level: LogLevel;
  /** The message. */
  readonly message: string;
  /** Absent when the call gave no data. The same object as in the call, not a copy. */
  readonly data?: unknown;
}

/** A logger for tests: it prints nothing, and keeps what was logged. */
export interface IDeterministicLoggerProvider extends ILoggerProvider {
  /** Every message logged so far, oldest first, whether its level has a callback or not. */
  readonly entries: readonly ILogEntry[];
}

/** `asArranged()`'s options. A callback runs once the entry is kept: one that throws doesn't lose it. */
export interface IArrangedLoggerOptions extends ILogCallbackSetter<IArrangedLoggerOptions> {}

/** Builds an arranged logger provider. */
export interface IArrangedLoggerProviderBuilder {
  /** Builds the logger provider, with no entries yet. */
  create(): IDeterministicLoggerProvider;
}

/** Starts building a deterministic logger provider: pick the mode first. */
export interface IDeterministicLoggerProviderBuilder {
  /**
   * Keeps every message in `entries`, and calls the callbacks that `configure` declares, if any,
   * e.g. `(arrange) => arrange.withError(() => ++errorCount)`.
   * @throws {TypeError} If `configure` is not a function, or returns something other than the
   * options it was given.
   */
  asArranged(
    configure?: (arrange: IArrangedLoggerOptions) => IArrangedLoggerOptions,
  ): IArrangedLoggerProviderBuilder;
}

/**
 * Starts building a deterministic logger provider: `createLoggerProvider().asArranged().create()`.
 */
export function createDeterministicLoggerProvider(): IDeterministicLoggerProviderBuilder {
  return {
    asArranged: (configure = (arrange) => arrange) => {
      const options = new LogCallbackOptions();
      const example = "(arrange) => arrange.withError(() => ++errorCount)";
      configureWith("asArranged()", configure, options, example);
      const { declared } = options;
      return {
        create: () => {
          const entries: ILogEntry[] = [];
          const logger = createLogger(declared, (level, message, data) => {
            entries.push(data === undefined ? { level, message } : { level, message, data });
          });
          return { ...logger, entries };
        },
      };
    },
  };
}
