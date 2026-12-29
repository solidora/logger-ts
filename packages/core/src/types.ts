/** How serious a message is, from the most serious to the most detailed. */
export type LogLevel = "error" | "warn" | "info" | "debug" | "trace";

/** Logs `message`, with at most one piece of data: an object, an `Error`, or anything else. */
export type LogMethod = (message: string, data?: unknown) => void;

/**
 * Receives each message of one level. `data` is `undefined` when the call gave none.
 *
 * It runs inside the call to the logger, so `new Error().stack` leads back to the code that
 * logged. What it returns is ignored, a promise included; what it throws reaches that code.
 */
export type LogCallback = (message: string, data: unknown) => void;

/** Receives each message of every level without a callback of its own, like {@link LogCallback}. */
export type LogDefaultCallback = (level: LogLevel, message: string, data: unknown) => void;

/** Logs messages. Each method also works detached: `const { error } = logger`. */
export interface ILoggerProvider {
  /** Logs a failure. */
  readonly error: LogMethod;
  /** Logs something unexpected that isn't a failure. */
  readonly warn: LogMethod;
  /** Logs a normal event. */
  readonly info: LogMethod;
  /** Logs a detail that helps to find a bug. */
  readonly debug: LogMethod;
  /** Logs the finest details. Whether it comes with a stack trace is up to the destination. */
  readonly trace: LogMethod;
  /**
   * Logs at a level known only at run time: the same as calling the method of that level.
   * @throws {TypeError} If `level` is not a log level.
   */
  readonly log: (level: LogLevel, message: string, data?: unknown) => void;
}

/** Declares callbacks. For the same level, the last one declared wins. */
export interface ILogCallbackSetter<TOptions> {
  /**
   * Calls `callback` for each `error` message.
   * @throws {TypeError} If `callback` is not a function.
   */
  withError(callback: LogCallback): TOptions;
  /**
   * Calls `callback` for each `warn` message.
   * @throws {TypeError} If `callback` is not a function.
   */
  withWarn(callback: LogCallback): TOptions;
  /**
   * Calls `callback` for each `info` message.
   * @throws {TypeError} If `callback` is not a function.
   */
  withInfo(callback: LogCallback): TOptions;
  /**
   * Calls `callback` for each `debug` message.
   * @throws {TypeError} If `callback` is not a function.
   */
  withDebug(callback: LogCallback): TOptions;
  /**
   * Calls `callback` for each `trace` message.
   * @throws {TypeError} If `callback` is not a function.
   */
  withTrace(callback: LogCallback): TOptions;
  /**
   * Calls `callback` for each message of every level without a callback of its own: never both for
   * the same message.
   * @throws {TypeError} If `callback` is not a function.
   */
  withLog(callback: LogDefaultCallback): TOptions;
}
