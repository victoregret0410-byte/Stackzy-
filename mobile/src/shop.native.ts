import { Platform } from "react-native";
import type { PurchasesPackage } from "react-native-purchases";
const ios = Platform.OS === "ios";
const key = ios
  ? process.env.EXPO_PUBLIC_RC_IOS
  : process.env.EXPO_PUBLIC_RC_ANDROID;
const unit = ios
  ? process.env.EXPO_PUBLIC_REWARD_IOS
  : process.env.EXPO_PUBLIC_REWARD_ANDROID;
const mode = process.env.EXPO_PUBLIC_ADS;
export const ads = mode === "test" || (mode === "live" && !!unit);
export const shop = !!key;
let item: PurchasesPackage | undefined;
let configured = false;
function store() {
  // Load native modules only when enabled in a device build.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const rc = require("react-native-purchases")
    .default as typeof import("react-native-purchases").default;
  if (!key) throw Error("Boutique inactive");
  if (!configured) {
    rc.configure({ apiKey: key });
    configured = true;
  }
  return rc;
}
export async function offer() {
  const rc = store();
  const owned = !!(await rc.getCustomerInfo()).entitlements.active.aurora;
  if (!owned) item = (await rc.getOfferings()).current?.lifetime ?? undefined;
  return { owned, price: item?.product.priceString };
}
export async function buy(restore: boolean) {
  const rc = store();
  if (!restore && !item) throw Error("Article indisponible");
  const info = restore
    ? await rc.restorePurchases()
    : (await rc.purchasePackage(item!)).customerInfo;
  return !!info.entitlements.active.aurora;
}
function moduleAds() {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require("react-native-google-mobile-ads") as typeof import("react-native-google-mobile-ads");
}
export async function privacy() {
  await moduleAds().AdsConsent.showPrivacyOptionsForm();
}
export async function reward() {
  const {
    AdsConsent,
    RewardedAd,
    RewardedAdEventType,
    AdEventType,
    TestIds,
    default: init,
  } = moduleAds();
  if (!(await AdsConsent.gatherConsent()).canRequestAds) return false;
  await init().initialize();
  const ad = RewardedAd.createForAdRequest(
    mode === "test" ? TestIds.REWARDED : unit!,
    { requestNonPersonalizedAdsOnly: true },
  );
  return new Promise<boolean>((resolve) => {
    let earned = false;
    function end() {
      clearTimeout(timer);
      ad.removeAllListeners();
      resolve(earned);
    }
    const timer = setTimeout(end, 20000);
    ad.addAdEventListener(RewardedAdEventType.LOADED, () => {
      clearTimeout(timer);
      ad.show().catch(end);
    });
    ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => {
      earned = true;
    });
    ad.addAdEventListener(AdEventType.CLOSED, end);
    ad.addAdEventListener(AdEventType.ERROR, end);
    ad.load();
  });
}
