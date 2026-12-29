import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import {
  createLoggerProvider,
  type IDeclaredNativeLoggerOptions,
  type INativeLoggerOptions,
  type LogLevel,
} from "../src/index.ts";
import { levels } from "./helpers.ts";

const calls: unknown[][] = [];

beforeEach(() => {
  calls.length = 0;
  for (const level of levels) {
    vi.spyOn(console, level).mockImplementation((...received: unknown[]) => {
      calls.push([level, ...received]);
    });
  }
});
afterEach(() => {
  vi.restoreAllMocks();
});

const create = (configure: (native: INativeLoggerOptions) => IDeclaredNativeLoggerOptions) =>
  createLoggerProvider().asNative(configure).create();

describe("console forwarding", () => {
  it("is off by default", () => {
    const logger = create((native) => native.withLog(() => {}));
    for (const level of levels) logger[level]("a");
    expect(calls).toEqual([]);
  });

  it("calls the console method of each level, with the message alone when there is no data", () => {
    const logger = create((native) => native.withConsoleForwarding());
    for (const level of levels) logger[level]("a");
    logger.log("warn", "b");
    expect(calls).toEqual([...levels.map((level) => [level, "a"]), ["warn", "b"]]);
  });

  it("gives the data as it is, and never reads the message as a format", () => {
    const logger = create((native) => native.withConsoleForwarding({}));
    const data = new Error("a");
    logger.error("100%d done", data);
    logger.info("a", null);
    expect(calls).toEqual([
      ["error", "%s", "100%d done", data],
      ["info", "%s", "a", null],
    ]);
    expect(calls[0]?.[3]).toBe(data);
  });

  it("sends only the levels it is given, the last call wins", () => {
    const logger = create((native) =>
      native.withConsoleForwarding().withConsoleForwarding({ levels: ["warn", "error"] }),
    );
    for (const level of levels) logger[level]("a");
    expect(calls).toEqual([
      ["error", "a"],
      ["warn", "a"],
    ]);
  });

  it("comes before the callback, and is not lost when it throws", () => {
    const logger = create((native) =>
      native
        .withConsoleForwarding()
        .withWarn(() => calls.push(["callback"]))
        .withError(() => {
          throw new Error("full disk");
        }),
    );
    logger.warn("a");
    expect(() => logger.error("b")).toThrow("full disk");
    expect(calls).toEqual([["warn", "a"], ["callback"], ["error", "b"]]);
  });

  it("keeps its own copy of the levels", () => {
    const chosen: LogLevel[] = ["error"];
    const logger = create((native) => native.withConsoleForwarding({ levels: chosen }));
    chosen.push("warn");
    logger.warn("a");
    expect(calls).toEqual([]);
  });

  it("refuses wrong levels", () => {
    const forward = (wrong: unknown) => () =>
      create((native) => native.withConsoleForwarding({ levels: wrong as LogLevel[] }));
    expect(forward("error")).toThrow(
      new TypeError("withConsoleForwarding() takes { levels } as a list of log levels"),
    );
    expect(forward(["error", "fatal"])).toThrow(
      new TypeError(
        'withConsoleForwarding() takes "error", "warn", "info", "debug" or "trace", not "fatal"',
      ),
    );
    expect(forward([])).toThrow(
      new RangeError("withConsoleForwarding() needs at least one level: don't call it for none"),
    );
  });
});

describe("asNative()", () => {
  const example = "(native) => native.withConsoleForwarding()";
  const asNative = (configure: unknown) => () =>
    createLoggerProvider().asNative(
      configure as (native: INativeLoggerOptions) => IDeclaredNativeLoggerOptions,
    );

  it("needs a function that returns what it was given, with a destination", () => {
    expect(asNative(undefined)).toThrow(
      new TypeError(`asNative() takes a function, e.g. ${example}`),
    );
    expect(asNative(() => undefined)).toThrow(
      new TypeError(`asNative() needs its function to return what it was given, e.g. ${example}`),
    );
    expect(asNative((native: unknown) => native)).toThrow(
      new TypeError(`asNative() needs a destination, e.g. ${example}`),
    );
  });

  it("takes as many callbacks as levels sent to the console", () => {
    const logger = create((native) =>
      native.withInfo(() => calls.push(["callback"])).withConsoleForwarding({ levels: ["error"] }),
    );
    logger.info("a");
    logger.error("b");
    expect(calls).toEqual([["callback"], ["error", "b"]]);
  });

  it("is silent for a level without a destination", () => {
    const messages: string[] = [];
    const logger = create((native) => native.withError((message) => messages.push(message)));
    for (const level of levels) logger[level](level);
    expect(messages).toEqual(["error"]);
    expect(calls).toEqual([]);
  });
});
