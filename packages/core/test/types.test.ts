import { expectTypeOf, test } from "vite-plus/test";
import {
  createLoggerProvider as createDeterministic,
  type IDeterministicLoggerProvider,
} from "../src/deterministic.ts";
import { createLoggerProvider, type ILoggerProvider } from "../src/index.ts";

// These tests run in the type checker (`vp check`): each @ts-expect-error must stay an error.
// The calls that must not compile sit in functions never called, so they never run.

test("a native logger needs a destination", () => {
  const logger = createLoggerProvider()
    .asNative((native) => native.withConsoleForwarding({ levels: ["warn"] }))
    .create();
  expectTypeOf(logger).toEqualTypeOf<ILoggerProvider>();

  expectTypeOf(() => {
    // @ts-expect-error no destination
    createLoggerProvider().asNative();
    // @ts-expect-error no destination declared
    createLoggerProvider().asNative((native) => native);
    // @ts-expect-error not a level
    createLoggerProvider().asNative((native) => native.withConsoleForwarding({ levels: ["log"] }));
    // @ts-expect-error entries are only for tests
    expectTypeOf(logger.entries);
  }).toBeFunction();
});

test("a deterministic logger fits wherever a logger does", () => {
  let errorCount = 0;
  const logger = createDeterministic()
    .asArranged((arrange) => arrange.withError(() => ++errorCount))
    .create();
  expectTypeOf(logger).toEqualTypeOf<IDeterministicLoggerProvider>();
  expectTypeOf(logger).toExtend<ILoggerProvider>();

  expectTypeOf(() => {
    // @ts-expect-error not a level
    logger.log("fatal", "a");
    // @ts-expect-error at most one piece of data
    logger.info("a", 1, 2);
    // @ts-expect-error a message is a text
    logger.error(new Error("a"));
    // @ts-expect-error entries can't be changed
    logger.entries.push({ level: "info", message: "a" });
    // @ts-expect-error nothing is printed in tests
    createDeterministic().asArranged((arrange) => arrange.withConsoleForwarding());
  }).toBeFunction();
});
