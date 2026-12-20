const testAppId = 'ca-app-pub-3940256099942544~3347511713';

module.exports = ({ config }) => {
  // Keep the config plugin in sync with the native modules in this build.
  if (require('./package.json').expo.autolinking.android.exclude.includes('react-native-google-mobile-ads')) return config;
  const appId = process.env.ADMOB_ANDROID_APP_ID?.trim();
  const bannerId = process.env.ADMOB_ANDROID_BANNER_ID?.trim();
  if (Boolean(appId) !== Boolean(bannerId)) {
    throw new Error('Set both AdMob Android IDs or leave both unset to use test ads.');
  }
  if (appId && (!/^ca-app-pub-\d{16}~\d{10}$/.test(appId)
    || !/^ca-app-pub-\d{16}\/\d{10}$/.test(bannerId))) {
    throw new Error('Use an AdMob Android app ID with ~ and a banner unit ID with /.');
  }

  return {
    ...config,
    plugins: [...config.plugins, ['react-native-google-mobile-ads', {
      androidAppId: appId || testAppId,
      delayAppMeasurementInit: true,
    }]],
    extra: { ...config.extra, adMobBannerId: bannerId || null },
  };
};
