// Deterministic mode, for tests: nothing is printed, and the test reads what was logged.
import { createLoggerProvider } from "@solidora/logger/deterministic";
import { PaymentService } from "./payment.ts";

const logger = createLoggerProvider().asArranged().create();
new PaymentService(logger).pay(20);
new PaymentService(logger).pay(0);

console.log("--- entries: what your code logged, in order");
console.log(logger.entries);

// Callbacks are optional. They have the same names as in production.
let errorCount = 0;
const counting = createLoggerProvider()
  .asArranged((arrange) => arrange.withError(() => ++errorCount))
  .create();
new PaymentService(counting).pay(0);
new PaymentService(counting).pay(-1);

console.log("--- a callback counting the errors");
console.log(errorCount);

// A callback that throws makes a test fail as soon as an error is logged.
const strict = createLoggerProvider()
  .asArranged((arrange) =>
    arrange.withError((message) => {
      throw new Error(`Unexpected error log: ${message}`);
    }),
  )
  .create();

console.log("--- a callback refusing any error");
try {
  new PaymentService(strict).pay(0);
} catch (error) {
  console.log(String(error));
}
