# PAX 3 remote

A browser remote for the PAX 3 over Bluetooth. It runs entirely in the browser: no account, no install, no server.

Live site: https://nawaaz777.github.io/pax3-remote/

## Use

1. Open the site in a browser with Web Bluetooth: Chrome or Edge on a computer or Android, or the Bluefy browser on iPhone and iPad. Safari does not work.
2. Add the 8-character serial number printed on the back of the device.
3. Shake the device until the lights pulse blue, then choose Connect and pick it from the list.

## What is in this repository

- `main` holds the source code.
- `gh-pages` holds the built site that GitHub Pages serves. Earlier builds are kept in its `v1/` and `v2/` folders.

## Changes from the original

This started as a copy of the open-source project [290asd/pax3-web](https://github.com/290asd/pax3-web) at commit `0c80d8a` (10 October 2026), itself a fork of [evertonstz/pax-romana](https://github.com/evertonstz/pax-romana). Changes made here:

- The site uses relative paths, so it works from any folder.
- Four one-tap temperature presets under the slider (Low, Medium, High, Max), matching the four temperatures on the device's own button: 360, 380, 400 and 420 °F. A tap sends the same command the slider does.
- A one-line guide under the presets.
- A few hidden extras.
- A demo mode: add `?demo` to the address to try the remote against a simulated device. Nothing is sent over Bluetooth, and the demo keeps its saved device apart from real ones.
- The upstream GitHub Actions workflows are left out; the site is built and pushed to `gh-pages` by hand.

The Bluetooth and device code is unchanged, apart from the two saved-device settings using a separate name in demo mode.

## Build

```
pnpm install
pnpm test
pnpm build
```

The built site lands in `dist/`. Copy its contents to the root of the `gh-pages` branch to publish.

## Licence

Released under the MIT licence; see `LICENSE`. Not affiliated with PAX Labs. Use at your own risk. Firmware updates are not supported.
