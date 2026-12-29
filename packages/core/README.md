# @solidora/logger

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz_small.svg)](https://stackblitz.com/github/solidora/logger-ts/tree/main/playground)
[![npm](https://img.shields.io/npm/v/@solidora%2Flogger.svg?cacheSeconds=43200)](https://npmx.dev/package/@solidora/logger)
[![jsr](https://img.shields.io/jsr/v/@solidora/logger?cacheSeconds=43200)](https://jsr.io/@solidora/logger)
[![license](https://img.shields.io/npm/l/@solidora/logger?cacheSeconds=43200)](https://github.com/solidora/logger-ts/blob/main/LICENSE)

<p align="center">
  <a href="https://solidora.github.io"><img alt="Solidora" src="https://solidora.github.io/solidora-mark.svg" height="128"></a>
</p>

## Solid logger. Own logs. Better tests.

`@solidora/logger` is a plain and DI-friendly object that replaces direct calls to `console` or to a logging library: log errors, warnings and details, and decide in one place where they go.

The console, your functions or your logging tool in production, a list of entries to read in tests.  
ESM and CommonJS, for Node, browsers, Deno, Bun and Workers.

**`@solidora/logger` is still in a PRE-MAJOR version and subject to BREAKING CHANGES!**

## Philosophy

`@solidora/logger` makes logging an explicit, injectable dependency: a single object with one method per level, swappable per call site.

Logs are scoped per call site and never leak into unrelated code, making tests deterministic by design. In a test, the entries are the ones of the code that received the provider. No global patch, no restore or cleanup step.

Your code says what happened, and never which tool writes it: changing the tool doesn't change your code.

## Features

- **Several modes**: native and arranged (entries you can read) - same API for production and tests.
- **Five levels**: `error`, `warn`, `info`, `debug` and `trace`, plus `log(level, ...)` for a level known only at run time.
- **Your tools**: plug in pino, winston or anything else with one function.
- **Console forwarding**: also send every level, or only some, to the console.
- **Nothing hidden**: a message goes only where you said.
- **Readable entries**: a test compares what was logged, without any setup.
- **No dependency**, and tree-shakable: no deterministic logger providers bundled when not imported.

## Install

```bash
npm install @solidora/logger
```

```bash
deno add jsr:@solidora/logger
```

## Usage

```typescript
// PROD: import the default production logger provider
import { createLoggerProvider, type ILoggerProvider } from "@solidora/logger";

class PaymentService {
  constructor(private readonly logger: ILoggerProvider) {}

  pay(amount: number) {
    if (amount <= 0) {
      this.logger.error("Payment refused", { amount });
      return false;
    }
    this.logger.info("Paid", { amount });
    return true;
  }
}

// create a production logger provider
const logger = createLoggerProvider()
  .asNative((native) => native.withConsoleForwarding())
  .create();
new PaymentService(logger).pay(20);
```

```typescript
// TEST: import the deterministic logger provider
import { createLoggerProvider } from "@solidora/logger/deterministic";

it("logs a refused payment", () => {
  // create a deterministic logger provider
  const logger = createLoggerProvider().asArranged().create();

  new PaymentService(logger).pay(0);

  expect(logger.entries).toEqual([
    { level: "error", message: "Payment refused", data: { amount: 0 } },
  ]);
});
```

With a logging tool, one function is enough:

```typescript
import pino from "pino";

const tool = pino();
const logger = createLoggerProvider()
  .asNative((native) => native.withLog((level, message, data) => tool[level](data, message)))
  .create();
```

## Logger modes

| Mode     | Behavior                                          | Typical use | Note                             |
| -------- | ------------------------------------------------- | ----------- | -------------------------------- |
| Native   | Calls your callbacks, the console, or both        | Production  | A level without either is silent |
| Arranged | Keeps the messages in `entries`, calls no console | Tests       | Callbacks are optional           |

```typescript
// from "@solidora/logger"
createLoggerProvider()
  .asNative((native) =>
    native
      .withError((message, data) => sendAlert(message, data)) // this level only
      .withLog((level, message, data) => tool[level](data, message)) // every other level
      .withConsoleForwarding({ levels: ["error", "warn"] }),
  )
  .create();

// from "@solidora/logger/deterministic"
createLoggerProvider().asArranged().create();
createLoggerProvider()
  .asArranged((arrange) => arrange.withError(() => ++errorCount))
  .create();
```

Both modes have `withError`, `withWarn`, `withInfo`, `withDebug`, `withTrace` and `withLog`. `withLog` is called for every level without a callback of its own: never both for the same message.

The console comes before the callback, and an entry is kept before its callback runs: a callback that throws loses neither.

## Baseline API

```typescript
logger.error("Payment failed", error);
logger.warn("Card expires soon", { days: 3 });
logger.info("Started");
logger.debug("Cache read", { key });
logger.trace("Entering pay()");
logger.log(level, "Imported", { count }); // the level is known only at run time
```

A message takes at most one piece of data, of any type. To log several, put them in an object.

## Errors

- `TypeError`: a wrong argument, an unknown level, or a native provider without any destination.
- `RangeError`: an empty list of levels for the console.
- Whatever a callback throws reaches the code that logged.

## Learn more

- [CONTRIBUTING.md](https://github.com/solidora/.github/blob/main/CONTRIBUTING.md) - reporting bugs/features, workflow, releases (shared by every solidora repository).
- [DEVELOPMENT.md](https://github.com/solidora/logger-ts/blob/main/DEVELOPMENT.md) - development setup and commands for this repository.
- [CHANGELOG.md](https://github.com/solidora/logger-ts/blob/main/packages/core/CHANGELOG.md) - changes log.

## Compatibility

[See compatibility](https://solidora.github.io/typescript/#compatibility)

## Notes

> [!IMPORTANT]
> Logging doesn't wait: a promise that a callback returns is ignored. A callback that sends messages to a server must handle its own failures, and the tool that groups them must be flushed before the program ends.

> [!NOTE]
> A callback that needs a stack trace can read `new Error().stack`: it runs inside the call to the logger.

## License

[MIT](https://github.com/solidora/logger-ts/blob/main/LICENSE)
