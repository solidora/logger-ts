import type { DeclaredCallbacks } from "./log-callback-options.ts";
import type { ILoggerProvider, LogDefaultCallback, LogLevel, LogMethod } from "./types.ts";
import { assertLevel } from "./validation.ts";

/** The method of one level: `before`, then the level's own callback, or else the default one. */
function createMethod(
  level: LogLevel,
  { [level]: own, log: byDefault }: DeclaredCallbacks,
  before: LogDefaultCallback,
): LogMethod {
  if (own !== undefined) {
    return (message, data) => {
      before(level, message, data);
      own(message, data);
    };
  }
  return (message, data) => {
    before(level, message, data);
    byDefault?.(level, message, data);
  };
}

/** A logger calling `before`, then the declared callback, for each message. */
export function createLogger(
  callbacks: DeclaredCallbacks,
  before: LogDefaultCallback,
): ILoggerProvider {
  const methods: Readonly<Record<LogLevel, LogMethod>> = {
    error: createMethod("error", callbacks, before),
    warn: createMethod("warn", callbacks, before),
    info: createMethod("info", callbacks, before),
    debug: createMethod("debug", callbacks, before),
    trace: createMethod("trace", callbacks, before),
  };
  return {
    ...methods,
    log: (level, message, data) => {
      assertLevel("log()", level);
      methods[level](message, data);
    },
  };
}
