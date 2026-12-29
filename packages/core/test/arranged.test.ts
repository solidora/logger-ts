import { describe, expect, it, vi } from "vite-plus/test";
import { createLoggerProvider, type IArrangedLoggerOptions } from "../src/deterministic.ts";
import { levels } from "./helpers.ts";

describe("entries", () => {
  it("keeps every message in order, and prints nothing", () => {
    const spies = levels.map((level) => vi.spyOn(console, level));
    const logger = createLoggerProvider().asArranged().create();
    expect(logger.entries).toEqual([]);
    for (const level of levels) logger[level](`a ${level}`, level);
    logger.log("info", "b", null);
    expect(logger.entries).toStrictEqual([
      ...levels.map((level) => ({ level, message: `a ${level}`, data: level })),
      { level: "info", message: "b", data: null },
    ]);
    for (const spy of spies) {
      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
    }
  });

  it("has no data key when the call gave none", () => {
    const { info, entries } = createLoggerProvider().asArranged().create();
    info("a");
    expect(entries).toStrictEqual([{ level: "info", message: "a" }]);
  });

  it("holds the same object as the call", () => {
    const { error, entries } = createLoggerProvider().asArranged().create();
    const data = new Error("a");
    error("b", data);
    expect(entries[0]?.data).toBe(data);
  });

  it("is filled before the callback runs, and even if it throws", () => {
    const seen: number[] = [];
    const logger = createLoggerProvider()
      .asArranged((arrange) =>
        arrange
          .withWarn(() => seen.push(logger.entries.length))
          .withError(() => {
            throw new Error("unexpected");
          }),
      )
      .create();
    logger.warn("a");
    expect(() => logger.error("b")).toThrow("unexpected");
    expect(seen).toEqual([1]);
    expect(logger.entries.map(({ message }) => message)).toEqual(["a", "b"]);
  });

  it("belongs to one provider", () => {
    const builder = createLoggerProvider().asArranged();
    const first = builder.create();
    first.info("a");
    expect(builder.create().entries).toEqual([]);
  });
});

describe("asArranged()", () => {
  const example = "(arrange) => arrange.withError(() => ++errorCount)";
  const asArranged = (configure: unknown) => () =>
    createLoggerProvider().asArranged(
      configure as (arrange: IArrangedLoggerOptions) => IArrangedLoggerOptions,
    );

  it("needs a function that returns what it was given, if any", () => {
    expect(asArranged(null)).toThrow(
      new TypeError(`asArranged() takes a function, e.g. ${example}`),
    );
    expect(asArranged(() => undefined)).toThrow(
      new TypeError(`asArranged() needs its function to return what it was given, e.g. ${example}`),
    );
  });
});
