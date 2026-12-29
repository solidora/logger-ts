/**
 * Native logger providers: they send messages to the console, to your callbacks, or to both.
 * @module
 */
export { createLoggerProvider } from "./native-builder.ts";
export type {
  IConsoleForwardingOptions,
  IDeclaredNativeLoggerOptions,
  ILoggerProviderBuilder,
  INativeLoggerOptions,
  INativeLoggerProviderBuilder,
  INativeLoggerSetter,
} from "./native-builder.ts";
export type * from "./types.ts";
