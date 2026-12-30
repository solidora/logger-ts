import { describe, test } from "vite-plus/test";
import { createLoggerProvider as createDeterministic } from "../src/deterministic.ts";
import {
  createLoggerProvider,
  type ILogCallbackSetter,
  type ILoggerProvider,
} from "../src/index.ts";

/** Messages per benchmark iteration: one takes too little time to measure on its own. */
const BATCH = 1000;

const data = { id: 1 };

/** Read by nobody, but keeps the engine from dropping the callbacks. */
let received = 0;
const receive = (): void => {
  received++;
};

/** Gives every level its own callback. */
const withOwn = <T extends ILogCallbackSetter<T>>(options: T): T =>
  options
    .withError(receive)
    .withWarn(receive)
    .withInfo(receive)
    .withDebug(receive)
    .withTrace(receive);

/** A benchmark name and the call logging one message. */
type Case = readonly [name: string, run: (logger: ILoggerProvider) => void];

const ownCases: Case[] = [
  ["error", (logger) => logger.error("Paid", data)],
  ["warn", (logger) => logger.warn("Paid", data)],
  ["info", (logger) => logger.info("Paid", data)],
  ["debug", (logger) => logger.debug("Paid", data)],
  ["trace", (logger) => logger.trace("Paid", data)],
  ["log", (logger) => logger.log("info", "Paid", data)],
];

const defaultCase: Case = ["info, default callback", (logger) => logger.info("Paid", data)];

const logMany =
  ([, run]: Case, create: () => ILoggerProvider) =>
  (): number => {
    const logger = create();
    for (let index = 0; index < BATCH; index++) run(logger);
    return received;
  };

describe("native provider", () => {
  test("create", async ({ bench }) => {
    await bench("create a provider", () =>
      createLoggerProvider()
        .asNative((native) => native.withLog(receive))
        .create()).run();
  });

  const own = createLoggerProvider()
    .asNative((native) => withOwn(native.withLog(receive)))
    .create();
  const byDefault = createLoggerProvider()
    .asNative((native) => native.withLog(receive))
    .create();

  test("log", async ({ bench }) => {
    await bench.compare(
      ...ownCases.map((ownCase) =>
        bench(
          ownCase[0],
          logMany(ownCase, () => own),
        ),
      ),
      bench(
        defaultCase[0],
        logMany(defaultCase, () => byDefault),
      ),
    );
  });
});

describe("arranged provider", () => {
  // A new provider each time: the entries of a shared one would grow without end.
  const own = createDeterministic().asArranged((arrange) => withOwn(arrange));
  const byDefault = createDeterministic().asArranged((arrange) => arrange.withLog(receive));

  test("log", async ({ bench }) => {
    await bench.compare(
      ...ownCases.map((ownCase) =>
        bench(
          ownCase[0],
          logMany(ownCase, () => own.create()),
        ),
      ),
      bench(
        defaultCase[0],
        logMany(defaultCase, () => byDefault.create()),
      ),
    );
  });
});
