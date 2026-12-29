import type { ILoggerProvider } from "@solidora/logger";

/** The application code: it says what happened, and never where the messages go. */
export class PaymentService {
  readonly #logger: ILoggerProvider;

  constructor(logger: ILoggerProvider) {
    this.#logger = logger;
  }

  pay(amount: number): boolean {
    this.#logger.debug("Paying", { amount });
    if (amount <= 0) {
      this.#logger.error("Payment refused", { amount });
      return false;
    }
    // A level known only at run time.
    this.#logger.log(amount > 1000 ? "warn" : "info", "Paid", { amount });
    return true;
  }
}
