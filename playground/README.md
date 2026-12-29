# Try @solidora/logger

- `native.ts`: the production provider, sending messages to the console and to functions.
- `deterministic.ts`: the test provider. It prints nothing by itself, and keeps what was logged.
- `payment.ts`: the application code both of them use.

Edit a file, then run it again in the terminal:

```bash
npm run native
npm run deterministic
```
