// Android-app-only bits (Capacitor). On the web every export here does nothing.
const Cap = window.Capacitor;
let App = null;
try { if (Cap && Cap.isNativePlatform && Cap.isNativePlatform()) App = Cap.registerPlugin('App'); } catch (e) { /* web */ }
export const isApp = !!App;

// the phone's back button (or back gesture): fn decides what it does; without a listener Android would close the game
export function onBack(fn) {
  if (App) App.addListener('backButton', () => fn());
}
// sends the game to the background (like the home button), keeping it where it was
export function minimize() {
  if (App) App.minimizeApp().catch(() => {});
}

// Google Play in-app update: when a newer version is on the Play Store, Google's own update screen opens
// over the game, downloads it and restarts the app; no trip to the store. Closing that screen skips it until the next launch.
let AppUpdate = null;
try { if (App) AppUpdate = Cap.registerPlugin('AppUpdate'); } catch (e) { /* web */ }
export async function checkUpdate() {
  if (!AppUpdate) return;
  try {
    const info = await AppUpdate.getAppUpdateInfo();
    const avail = info.updateAvailability === 2 || info.updateAvailability === 3;   // available, or one already started
    if (avail && info.immediateUpdateAllowed) await AppUpdate.performImmediateUpdate();
  } catch (e) { /* not installed from the Play Store (debug build), offline, or the player closed it */ }
}
