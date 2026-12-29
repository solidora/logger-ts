// Native mode, for production: the messages go where you say, and nowhere else.
import { createLoggerProvider } from "@solidora/logger";
import { PaymentService } from "./payment.ts";

// To the console. Without `levels`, every level goes there.
const toConsole = createLoggerProvider()
  .asNative((native) => native.withConsoleForwarding({ levels: ["error", "warn", "info"] }))
  .create();

console.log("--- console: no debug message");
new PaymentService(toConsole).pay(20);
new PaymentService(toConsole).pay(0);

// To your own functions. A logging tool plugs in the same way, e.g. pino:
// native.withLog((level, message, data) => pino[level](data, message))
let alertCount = 0;
const toFunctions = createLoggerProvider()
  .asNative((native) =>
    native
      .withError((message) => console.log(`ALERT ${++alertCount}: ${message}`))
      // Every level without a function of its own.
      .withLog((level, message, data) => console.log(JSON.stringify({ level, message, data }))),
  )
  .create();

console.log("--- your functions: errors become alerts, the rest is JSON");
new PaymentService(toFunctions).pay(5000);
new PaymentService(toFunctions).pay(-1);
