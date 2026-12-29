import { describe, expect, it } from "vite-plus/test";
import { createLoggerProvider as createDeterministic } from "../src/deterministic.ts";
import {
  createLoggerProvider as createNative,
  type ILogCallbackSetter,
  type ILoggerProvider,
  type LogLevel,
} from "../src/index.ts";
import { levels, setters } from "./helpers.ts";

/** Declares callbacks the same way in either mode. */
type Declare = <T extends ILogCallbackSetter<T>>(options: T) => T;

const modes: Record<string, (declare: Declare) => ILoggerProvider> = {
  native: (declare) =>
    createNative()
      // Something is always declared first, which a real callback then replaces.
      .asNative((native) => declare(native.withLog(() => {})))
      .create(),
  arranged: (declare) =>
    createDeterministic()
      .asArranged((arrange) => declare(arrange))
      .create(),
};

describe.for(Object.entries(modes))("callbacks, %s", ([, create]) => {
  it.for(levels)("calls the callback of %s only, with the message and the data", (level) => {
    const calls: unknown[][] = [];
    const logger = create((options) =>
      options[setters[level]]((...received: unknown[]) => calls.push(received)),
    );
    const data = { id: 1 };
    for (const other of levels) logger[other](other, data);
    expect(calls).toEqual([[level, data]]);
    expect(calls[0]?.[1]).toBe(data);
  });

  it("gives undefined when the call has no data", () => {
    const calls: unknown[][] = [];
    const logger = create((options) =>
      options
        .withError((...received) => calls.push(received))
        .withLog((...received) => calls.push(received)),
    );
    logger.error("a");
    logger.info("b");
    expect(calls).toEqual([
      ["a", undefined],
      ["info", "b", undefined],
    ]);
  });

  it.for(levels)("log() at %s does the same as its method", (level) => {
    const calls: unknown[][] = [];
    const logger = create((options) =>
      options[setters[level]]((...received: unknown[]) => calls.push(received)),
    );
    logger.log(level, "a", 1);
    expect(calls).toEqual([["a", 1]]);
  });

  it("calls the default callback for the levels without their own, never both", () => {
    const calls: string[] = [];
    const logger = create((options) =>
      options
        .withWarn((message) => calls.push(`own ${message}`))
        .withLog((level, message, data) => calls.push(`${level} ${message} ${String(data)}`)),
    );
    for (const level of levels) logger[level]("a", 1);
    expect(calls).toEqual(["error a 1", "own a", "info a 1", "debug a 1", "trace a 1"]);
  });

  it("keeps the last callback declared for a level", () => {
    const calls: string[] = [];
    const logger = create((options) =>
      options
        .withError(() => calls.push("first"))
        .withError(() => calls.push("last"))
        .withLog(() => calls.push("first default"))
        .withLog(() => calls.push("last default")),
    );
    logger.error("a");
    logger.warn("a");
    expect(calls).toEqual(["last", "last default"]);
  });

  it("works with detached methods", () => {
    const calls: string[] = [];
    const { error, log } = create((options) => options.withLog((level) => calls.push(level)));
    error("a");
    log("debug", "a");
    expect(calls).toEqual(["error", "debug"]);
  });

  it("returns nothing, whatever the callback returns", () => {
    const logger = create((options) => options.withError(() => 1).withLog(() => 1));
    expect([logger.error("a"), logger.info("a"), logger.log("error", "a")]).toEqual([
      undefined,
      undefined,
      undefined,
    ]);
  });

  it("lets what a callback throws reach the code that logged", () => {
    const failure = new Error("full disk");
    const logger = create((options) =>
      options.withError(() => {
        throw failure;
      }),
    );
    expect(() => logger.error("a")).toThrow(failure);
  });

  it("keeps the code that logged close in the stack trace", () => {
    let stack = "";
    const logger = create((options) =>
      options.withTrace((message) => {
        stack = new Error(message).stack ?? "";
      }),
    );
    // The error's message, the callback, then our lines.
    const lineOfCaller = (): number =>
      stack.split("\n").findIndex((line) => line.includes("placeOrder"));
    (function placeOrder() {
      logger.trace("a");
    })();
    expect(lineOfCaller()).toBe(3);
    (function placeOrder() {
      logger.log("trace", "a");
    })();
    expect(lineOfCaller()).toBe(4);
  });

  it("refuses an unknown level", () => {
    const { log } = create((options) => options);
    for (const level of ["fatal", "log", "toString", undefined]) {
      expect(() => log(level as LogLevel, "a")).toThrow(TypeError);
    }
    expect(() => log("fatal" as LogLevel, "a")).toThrow(
      'log() takes "error", "warn", "info", "debug" or "trace", not "fatal"',
    );
    expect(() => log(Number.NaN as unknown as LogLevel, "a")).toThrow(/not NaN$/);
  });

  it.for([...Object.values(setters), "withLog"] as const)(
    "refuses a callback that isn't a function in %s()",
    (setter) => {
      expect(() => create((options) => options[setter]("a" as unknown as () => void))).toThrow(
        new TypeError(`${setter}() takes a function, not "a"`),
      );
    },
  );

  it("ignores callbacks declared once the mode is set", () => {
    const calls: string[] = [];
    let kept: ILogCallbackSetter<unknown> | undefined;
    const logger = create((options) => {
      kept = options;
      return options.withError(() => calls.push("declared"));
    });
    kept?.withError(() => calls.push("too late"));
    logger.error("a");
    expect(calls).toEqual(["declared"]);
  });
});
