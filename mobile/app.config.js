module.exports = ({ config }) => {
  const live = process.env.EXPO_PUBLIC_ADS === "live";
  const androidAppId = live
    ? process.env.ADMOB_ANDROID
    : "ca-app-pub-3940256099942544~3347511713";
  const iosAppId = live
    ? process.env.ADMOB_IOS
    : "ca-app-pub-3940256099942544~1458002511";
  if (!androidAppId || !iosAppId) throw Error("Identifiants AdMob requis");
  return {
    ...config,
    plugins: [
      ...config.plugins,
      [
        "react-native-google-mobile-ads",
        { androidAppId, iosAppId, delayAppMeasurementInit: true },
      ],
    ],
  };
};
