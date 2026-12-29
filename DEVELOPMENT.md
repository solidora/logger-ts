# Developing @solidora/logger

How to work on this repository: setup, commands, and what a change here has to keep true.
The rules shared by every solidora repository (reporting issues, branch and commit
conventions, pull requests, releases) are in the organization's
[CONTRIBUTING.md](https://github.com/solidora/.github/blob/main/CONTRIBUTING.md), and
vulnerabilities are reported as its
[SECURITY.md](https://github.com/solidora/.github/blob/main/SECURITY.md) describes.

## Setup

Requires [Vite+](https://viteplus.dev/) (`vp`) and [Deno](https://deno.com/) in the PATH. Vite+
downloads the pinned package manager ([Bun](https://bun.com/)) and a compatible
[Node.js](https://nodejs.org/) on its own.

```bash
git clone https://github.com/solidora/logger-ts.git
cd logger-ts
vp install
```

## Development Commands

| Command                  | What it does                                                                      |
| ------------------------ | --------------------------------------------------------------------------------- |
| `vp test`                | Run all tests                                                                     |
| `vp run build`           | Build every package                                                               |
| `vp check`               | Format, lint, and type-check                                                      |
| `vp run verify-packages` | Pack every publishable package and check the tarball (needs a build first)        |
| `vp run fallow`          | Analyze code quality from the coverage report                                     |
| `vp run bench`           | Run the benchmarks in `packages/*/bench` (CodSpeed measures them in CI)           |
| `vp run ready`           | The full local gate: build, check, verify, e2e, TypeScript floor, tests, mutation |

## Local gate

Before pushing, run `vp run ready`. Commit scopes are the package folder names, e.g.
`feat(core): ...`.

## Benchmarks

`packages/core/bench/*.bench.ts` measures both providers with Vitest's `bench` fixture, with
callbacks that do nothing: a real console or logging tool would dominate. The `CodSpeed` workflow
runs `vp run bench` under [CodSpeed](https://codspeed.io)'s CPU simulation on every push to `main`
and every pull request, and reports on the pull request which benchmarks got faster or slower. To
measure locally the same way, install the [CodSpeed CLI](https://codspeed.io/docs/cli) and run
`codspeed run -m simulation -- vp run bench`.

## Stack traces

A callback may read `new Error().stack` to find the code that logged, so keep our own lines there few:
one for a method such as `error()`, two for `log()`. `packages/core/test/contract.test.ts` checks it in
both modes.
