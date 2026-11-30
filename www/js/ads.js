// Real rewarded ads (AdMob) when the game runs as the Android app. On the web there is no
// ad account, so main.js keeps showing its made-up "ANÚNCIO DE TESTE" screens.
//
// Real AdMob ids (account pub-1540551645874926). The app id is in android/app/src/main/AndroidManifest.xml.
// To try ads without risking the account, set TESTING to true: Google then serves sample ads that pay nothing.
// Never tap your own real ads.
const REWARD_ID = 'ca-app-pub-1540551645874926/3768172735';
const TESTING = false;

const Cap = window.Capacitor;
let AdMob = null;
try { if (Cap && Cap.isNativePlatform && Cap.isNativePlatform()) AdMob = Cap.registerPlugin('AdMob'); } catch (e) { /* no ads, the game still runs */ }
export const realAds = !!AdMob;

let ready = false, loading = null, rewarded = false, failed = false, endShow = null;

function prepare() {
  if (loading || ready) return loading;
  loading = AdMob.prepareRewardVideoAd({ adId: REWARD_ID, isTesting: TESTING })
    .then(() => { ready = true; }, () => { ready = false; })
    .finally(() => { loading = null; });
  return loading;
}

// started once at launch: the consent form (only where the law asks for it, e.g. Europe), then the first ad loads
const started = !AdMob ? Promise.resolve() : (async () => {
  try {
    const info = await AdMob.requestConsentInfo();
    if (info.isConsentFormAvailable && info.status === 'REQUIRED') await AdMob.showConsentForm();
  } catch (e) { /* no consent form: ads still load, non-personalised where needed */ }
  try {
    await AdMob.initialize({ initializeForTesting: TESTING });
    AdMob.addListener('onRewardedVideoAdReward', () => { rewarded = true; });
    AdMob.addListener('onRewardedVideoAdDismissed', () => endShow && endShow());
    AdMob.addListener('onRewardedVideoAdFailedToShow', () => { failed = true; if (endShow) endShow(); });
    prepare();
  } catch (e) { /* the app still works without ads */ }
})();

// shows one rewarded ad: 'rewarded' (watched to the end), 'skipped' (closed early) or 'failed' (none to show)
export async function showReward() {
  if (!AdMob) return 'failed';
  try {
    await started;
    if (!ready) await prepare();
    if (!ready) { prepare(); return 'failed'; }
    ready = false; rewarded = false; failed = false;
    const closed = new Promise((r) => { endShow = r; });
    AdMob.showRewardVideoAd().catch(() => { failed = true; if (endShow) endShow(); });
    await closed;
    endShow = null;
    prepare();   // the next one loads in the background
    return failed && !rewarded ? 'failed' : rewarded ? 'rewarded' : 'skipped';
  } catch (e) { return 'failed'; }
}
