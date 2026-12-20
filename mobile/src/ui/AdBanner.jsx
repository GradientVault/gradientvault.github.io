import { useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import Constants from 'expo-constants';
import mobileAds, {
  AdsConsent,
  AdsConsentPrivacyOptionsRequirementStatus,
  BannerAd,
  BannerAdSize,
  TestIds,
} from 'react-native-google-mobile-ads';
import { Button } from './Button.jsx';

let initialization;
let consentRequest;

function loadConsent() {
  consentRequest ??= AdsConsent.gatherConsent().catch(() => AdsConsent.getConsentInfo());
  return consentRequest;
}

export function AdBanner() {
  const [ready, setReady] = useState(false);
  const [privacyOptions, setPrivacyOptions] = useState(false);
  const [failed, setFailed] = useState(false);

  async function applyConsent(consent, active) {
    if (!active()) return;
    setPrivacyOptions(consent.privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED);
    setReady(false);
    if (consent.canRequestAds) {
      initialization ??= mobileAds().initialize().catch(error => {
        initialization = undefined;
        throw error;
      });
      await initialization;
      if (active()) {
        setFailed(false);
        setReady(true);
      }
    }
  }

  useEffect(() => {
    let mounted = true;
    loadConsent().then(consent => applyConsent(consent, () => mounted)).catch(() => {});
    return () => { mounted = false; };
  }, []);

  async function changePrivacyOptions() {
    try {
      setReady(false);
      await AdsConsent.showPrivacyOptionsForm();
      consentRequest = AdsConsent.getConsentInfo();
      await applyConsent(await consentRequest, () => true);
    } catch {
      Alert.alert('Privacy choices unavailable', 'Please try again later.');
    }
  }

  const productionUnit = Constants.expoConfig?.extra?.adMobBannerId;
  const unitId = __DEV__ || !productionUnit ? TestIds.ADAPTIVE_BANNER : productionUnit;
  if ((!ready || failed) && !privacyOptions) return null;
  return (
    <View style={styles.container}>
      {ready && !failed && (
        <BannerAd unitId={unitId} size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
          onAdFailedToLoad={() => setFailed(true)} />
      )}
      {privacyOptions && <Button label="Privacy choices" onPress={changePrivacyOptions} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 8, marginTop: 18, marginHorizontal: -16 },
});
