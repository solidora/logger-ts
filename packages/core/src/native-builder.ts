import { LogCallbackOptions } from "./log-callback-options.ts";
import { createLogger } from "./logger.ts";
import type { ILogCallbackSetter, ILoggerProvider, LogLevel } from "./types.ts";
import { assertLevel, configureWith, logLevels } from "./validation.ts";

declare const nativeState: unique symbol;

/** What `withConsoleForwarding()` sends to the console. */
export interface IConsoleForwardingOptions {
  /** The levels to send. Default: all of them. */
  readonly levels?: readonly LogLevel[];
}

/** The destinations that `asNative()` can declare. */
export interface INativeLoggerSetter extends ILogCallbackSetter<IDeclaredNativeLoggerOptions> {
  /**
   * Also calls the console method of the same name as the level, before the callback if there is
   * one. Without data, the console gets the message alone. The last call wins.
   * @throws {TypeError} If `options.levels` is not a list of log levels.
   * @throws {RangeError} If `options.levels` is empty.
   */
  withConsoleForwarding(options?: IConsoleForwardingOptions): IDeclaredNativeLoggerOptions;
}

/** `asNative()`'s options, before any destination is declared. */
export interface INativeLoggerOptions extends INativeLoggerSetter {
  /** Type-only mark: never set at runtime. */
  readonly [nativeState]?: "none";
}

/** `asNative()`'s options, once at least one destination is declared. */
export interface IDeclaredNativeLoggerOptions extends INativeLoggerSetter {
  /** Type-only mark: never set at runtime. */
  readonly [nativeState]?: "declared";
}

/** Builds a native logger provider. */
export interface INativeLoggerProviderBuilder {
  /** Builds the logger provider. */
  create(): ILoggerProvider;
}

/** Starts building a native logger provider: pick the mode first. */
export interface ILoggerProviderBuilder {
  /**
   * Sends the messages to the destinations that `configure` declares, and nowhere else: a level
   * without one is silent. E.g. `(native) => native.withConsoleForwarding()`.
   * @throws {TypeError} If `configure` is not a function, declares no destination, or returns
   * something other than the options it was given.
   */
  asNative(
    configure: (native: INativeLoggerOptions) => IDeclaredNativeLoggerOptions,
  ): INativeLoggerProviderBuilder;
}

/** @throws {TypeError|RangeError} If `levels` is not a list of at least one log level. */
function assertLevels(levels: unknown): void {
  if (!Array.isArray(levels)) {
    throw new TypeError("withConsoleForwarding() takes { levels } as a list of log levels");
  }
  if (levels.length === 0) {
    throw new RangeError(
      "withConsoleForwarding() needs at least one level: don't call it for none",
    );
  }
  for (const level of levels) assertLevel("withConsoleForwarding()", level);
}

class NativeLoggerOptions extends LogCallbackOptions {
  forwardedLevels: ReadonlySet<LogLevel> = new Set();

  withConsoleForwarding({ levels = logLevels }: IConsoleForwardingOptions = {}): this {
    assertLevels(levels);
    this.forwardedLevels = new Set(levels);
    return this;
  }
}

/** Calls the console method of `level`. */
function callConsole(level: LogLevel, message: string, data: unknown): void {
  if (data === undefined) console[level](message);
  // With more arguments, the console would read the "%" of a message as placeholders for them.
  else console[level]("%s", message, data);
}

/**
 * Starts building a native logger provider, e.g.
 * `createLoggerProvider().asNative((native) => native.withConsoleForwarding()).create()`.
 */
export function createLoggerProvider(): ILoggerProviderBuilder {
  return {
    asNative: (configure) => {
      const example = "(native) => native.withConsoleForwarding()";
      const options = new NativeLoggerOptions();
      configureWith("asNative()", configure, options, example);
      const { declared, forwardedLevels } = options;
      if (forwardedLevels.size + Object.keys(declared).length === 0) {
        throw new TypeError(`asNative() needs a destination, e.g. ${example}`);
      }
      return {
        create: () =>
          createLogger(declared, (level, message, data) => {
            if (forwardedLevels.has(level)) callConsole(level, message, data);
          }),
      };
    },
  };
}
