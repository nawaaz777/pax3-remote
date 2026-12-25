// Demo mode: open the site with ?demo in the address to try the remote
// against a simulated device. Nothing is sent over Bluetooth.
export const isDemo =
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).has('demo');

// Demo mode keeps its saved device apart from the real ones.
export const storageKey = (name: string): string =>
  isDemo ? `${name}:demo` : name;
