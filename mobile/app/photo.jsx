import { useState } from 'react';
import { ActivityIndicator, Image, ScrollView, Text } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { readPixels } from '../src/lib/photo.js';
import { extractColors } from '../src/lib/image-colors.js';
import { saveGradient } from '../src/store/gradients.js';
import { Button } from '../src/ui/Button.jsx';
import { GradientPreview } from '../src/ui/GradientPreview.jsx';
import { theme } from '../src/ui/theme.js';

export default function Photo() {
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function pick(source) {
    setBusy(true);
    setError('');
    try {
      if (source === 'camera') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          setError('Allow camera access to take a photo, or choose an existing one.');
          return;
        }
      }
      const options = { mediaTypes: ['images'] };
      const choice = source === 'camera'
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);
      if (choice.canceled) return;
      const uri = choice.assets[0].uri;
      const extracted = extractColors(await readPixels(uri), 4).map(({ hex }) => '#' + hex);
      if (!extracted.length) throw new Error('No colors');
      const colors = extracted.length === 1 ? [extracted[0], extracted[0]] : extracted;
      setResult({ uri, gradient: { type: 'linear', angle: 135, colors, name: 'Photo gradient' } });
    } catch {
      setError('Could not extract colors from that image. Try another photo.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 14 }}>
      <Text style={{ color: theme.text }}>Pick a photo to blend its dominant colors into a gradient.</Text>
      <Button label="Choose photo" onPress={() => pick('library')} disabled={busy} primary />
      <Button label="Take photo" onPress={() => pick('camera')} disabled={busy} />
      {busy && <ActivityIndicator color={theme.accent} />}
      {error !== '' && <Text accessibilityLiveRegion="polite" style={{ color: theme.text }}>{error}</Text>}
      {result && <>
        <Image source={{ uri: result.uri }} style={{ width: '100%', height: 150, borderRadius: 12 }} resizeMode="contain" />
        <GradientPreview key={result.uri} gradient={result.gradient} action={saveGradient} actionLabel="Save" />
      </>}
    </ScrollView>
  );
}
