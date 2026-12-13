# PAX 3 remote

A browser remote for the PAX 3 over Bluetooth. It runs entirely in the browser: no account, no install, no server.

## Use

1. Open the site in a browser with Web Bluetooth: Chrome or Edge on a computer or Android, or the Bluefy browser on iPhone and iPad. Safari does not work.
2. Add the 8-character serial number printed on the back of the device.
3. Shake the device until the lights pulse blue, then choose Connect and pick it from the list.

## Where this came from

This is a built copy of the open-source project [290asd/pax3-web](https://github.com/290asd/pax3-web) at commit `0c80d8a` (10 October 2026), itself a fork of [evertonstz/pax-romana](https://github.com/evertonstz/pax-romana). The only change is that the site uses relative paths, so it works from any folder.

Released under the MIT licence; see `LICENSE`. Not affiliated with PAX Labs. Use at your own risk. Firmware updates are not supported.
