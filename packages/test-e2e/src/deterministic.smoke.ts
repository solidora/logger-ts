// The arranged provider, from the package's deterministic entry.
import { createLoggerProvider } from "@solidora/logger/deterministic";
import { check, checkThrows, scenario } from "./scenario.ts";

export const done: Promise<void> = scenario({
  "entries are kept in order": () => {
    const logger = createLoggerProvider().asArranged().create();
    logger.info("Started");
    logger.log("error", "Payment failed", { id: 1 });
    const kept = JSON.stringify(logger.entries);
    const expected =
      '[{"level":"info","message":"Started"},{"level":"error","message":"Payment failed","data":{"id":1}}]';
    check(kept === expected, `entries: got ${kept}`);
  },
  "callbacks run, once the entry is kept": () => {
    let errorCount = 0;
    const logger = createLoggerProvider()
      .asArranged((arrange) =>
        arrange
          .withError(() => ++errorCount)
          .withLog((level) => {
            throw new Error(level);
          }),
      )
      .create();
    logger.error("a");
    checkThrows(() => logger.warn("b"), Error, "a callback that throws");
    check(errorCount === 1, `errors: got ${errorCount}`);
    check(logger.entries.length === 2, `entries: got ${logger.entries.length}`);
  },
});
