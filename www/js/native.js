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
