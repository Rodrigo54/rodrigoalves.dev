# rodrigoalves.dev

[![Netlify Status](https://api.netlify.com/api/v1/badges/406197a0-b334-47a9-963f-2d985d001b45/deploy-status)](https://app.netlify.com/projects/rodrigo54-blog/deploys)
[![CI](https://github.com/Rodrigo54/rodrigoalves.dev/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Rodrigo54/rodrigoalves.dev/actions/workflows/ci.yml?query=branch%3Amain)
[![Lighthouse performance](https://img.shields.io/endpoint?url=https%3A%2F%2Frodrigoalves.dev%2Fbadges%2Flighthouse-performance.json)](https://pagespeed.web.dev/analysis?url=https%3A%2F%2Frodrigoalves.dev%2F&form_factor=mobile)
[![Lighthouse acessibilidade](https://img.shields.io/endpoint?url=https%3A%2F%2Frodrigoalves.dev%2Fbadges%2Flighthouse-accessibility.json)](https://pagespeed.web.dev/analysis?url=https%3A%2F%2Frodrigoalves.dev%2F&form_factor=mobile)
[![Lighthouse boas práticas](https://img.shields.io/endpoint?url=https%3A%2F%2Frodrigoalves.dev%2Fbadges%2Flighthouse-best-practices.json)](https://pagespeed.web.dev/analysis?url=https%3A%2F%2Frodrigoalves.dev%2F&form_factor=mobile)
[![Lighthouse SEO](https://img.shields.io/endpoint?url=https%3A%2F%2Frodrigoalves.dev%2Fbadges%2Flighthouse-seo.json)](https://pagespeed.web.dev/analysis?url=https%3A%2F%2Frodrigoalves.dev%2F&form_factor=mobile)

[![Blog home page in the dark theme](src/assets/screenshot/wide.webp)](https://rodrigoalves.dev)

This project was generated with [Analog](https://analogjs.org), the fullstack meta-framework for Angular.

## Setup

Run `bun install` to install the application dependencies.

## Development

Run `bun start` for a dev server. Navigate to `http://localhost:5173/`. The application automatically reloads if you change any of the source files.

## Build

Run `bun run build` to build the client/server project. The client build artifacts are located in the `dist/analog/public` directory. The server for the API build artifacts are located in the `dist/analog/server` directory.

## Test

Run `bun run test` to run unit tests with [Vitest](https://vitest.dev).

## Screenshots

Run `bun run screenshots` after a build to regenerate the images in `src/assets/screenshot`, used by the web manifest and by this README. It requires Google Chrome to be installed.

## Post music and featured image

These commands fetch the data from a public link and write it to the front matter of `src/content/<post-slug>.md`, replacing the existing block. Without the slug, they only print the block:

```sh
bun run music <spotify-track-link> [post-slug]
bun run featured-image <unsplash-photo-link> [post-slug]
```

After changing a featured image, run `bun scripts/process-unsplash-imgs.ts` to download its optimized sizes.

## Community

- Visit and Star the [GitHub Repo](https://github.com/analogjs/analog)
- Join the [Discord](https://chat.analogjs.org)
- Follow us on [Twitter](https://twitter.com/analogjs)
- Become a [Sponsor](https://github.com/sponsors/brandonroberts)
