// The native provider, from the package's main entry, on the console of each runtime.
import { createLoggerProvider, type LogLevel } from "@solidora/logger";
import { check, checkThrows, scenario } from "./scenario.ts";

const levels: readonly LogLevel[] = ["error", "warn", "info", "debug", "trace"];

export const done: Promise<void> = scenario({
  "messages go to the callbacks": () => {
    const calls: string[] = [];
    const logger = createLoggerProvider()
      .asNative((native) =>
        native
          .withWarn((message) => calls.push(`own ${message}`))
          .withLog((level, message) => calls.push(`${level} ${message}`)),
      )
      .create();
    for (const level of levels) logger[level]("a");
    logger.log("info", "b");
    const expected = "error a,own a,info a,debug a,trace a,info b";
    check(calls.join() === expected, `calls: got ${calls.join()}`);
    checkThrows(() => logger.log("fatal" as LogLevel, "a"), TypeError, "unknown level");
  },
  "messages go to the console": () => {
    const logger = createLoggerProvider()
      .asNative((native) => native.withConsoleForwarding())
      .create();
    // Only that each method exists and is called: Deno 1 gives an npm package a console of its own,
    // which a scenario can't replace to read the calls. The unit tests check what it receives.
    for (const level of levels) logger[level](level);
    logger.info("100%d done", { id: 1 });
  },
});
