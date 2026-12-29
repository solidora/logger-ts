import type { ILogCallbackSetter, LogCallback, LogDefaultCallback, LogLevel } from "./types.ts";
import { assertCallback } from "./validation.ts";

/** The callback of each level that has one, and the default one under `log`. */
export type DeclaredCallbacks = { readonly [L in LogLevel]?: LogCallback } & {
  readonly log?: LogDefaultCallback;
};

/** The callback setters of both modes. */
export class LogCallbackOptions implements ILogCallbackSetter<LogCallbackOptions> {
  /** Replaced by each setter, never changed: whoever read it keeps what was declared then. */
  declared: DeclaredCallbacks = {};

  withError(callback: LogCallback): this {
    assertCallback("withError()", callback);
    return this.#declare({ error: callback });
  }

  withWarn(callback: LogCallback): this {
    assertCallback("withWarn()", callback);
    return this.#declare({ warn: callback });
  }

  withInfo(callback: LogCallback): this {
    assertCallback("withInfo()", callback);
    return this.#declare({ info: callback });
  }

  withDebug(callback: LogCallback): this {
    assertCallback("withDebug()", callback);
    return this.#declare({ debug: callback });
  }

  withTrace(callback: LogCallback): this {
    assertCallback("withTrace()", callback);
    return this.#declare({ trace: callback });
  }

  withLog(callback: LogDefaultCallback): this {
    assertCallback("withLog()", callback);
    return this.#declare({ log: callback });
  }

  #declare(callback: DeclaredCallbacks): this {
    this.declared = { ...this.declared, ...callback };
    return this;
  }
}
