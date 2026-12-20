import { StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { cssFor } from '../../../src/lib/catalog.js';
import { formatsFor, saveSvg } from '../lib/exports.js';
import { Button } from './Button.jsx';
import { theme } from './theme.js';
import { useState } from 'react';

export function GradientPreview({ gradient, action, actionLabel }) {
  const [status, setStatus] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [busy, setBusy] = useState(false);
  const css = cssFor(gradient);

  async function run(task, success) {
    try {
      const result = await task();
      setStatus(result === false ? 'Export canceled' : success);
    } catch {
      setStatus('Could not complete that action. Try again.');
    }
  }

  async function download() {
    setBusy(true);
    await run(() => saveSvg(gradient), 'SVG saved');
    setBusy(false);
  }

  return (
    <View style={styles.card}>
      <View style={[styles.sample, { backgroundColor: gradient.colors[0], experimental_backgroundImage: css }]}
        accessibilityLabel={`${gradient.type} gradient in ${gradient.colors.join(', ')}`} accessible />
      <Text style={styles.name}>{gradient.name}</Text>
      <Text style={styles.colors}>{gradient.colors.join('  ')}</Text>
      <View style={styles.actions}>
        <Button label="Copy CSS" onPress={() => run(() => Clipboard.setStringAsync(`background: ${css};`), 'Copied')} primary />
        <Button label={expanded ? 'Close export' : 'Export'} onPress={() => setExpanded(!expanded)} />
        {action && <Button label={actionLabel} onPress={() => run(() => action(gradient), 'Saved')} />}
      </View>
      {expanded && (
        <View style={styles.actions}>
          <Button label="Copy Tailwind class" onPress={() => run(() => Clipboard.setStringAsync(formatsFor(gradient).utility), 'Tailwind class copied')} />
          <Button label="Copy SVG" onPress={() => run(() => Clipboard.setStringAsync(formatsFor(gradient).svg), 'SVG copied')} />
          <Button label="Save SVG" disabled={busy} onPress={download} />
        </View>
      )}
      {status !== '' && <Text accessibilityLiveRegion="polite" style={styles.colors}>{status}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 12, borderWidth: 1, borderColor: theme.line, borderRadius: 16, gap: 10 },
  sample: { aspectRatio: 16 / 9, borderRadius: 12 },
  name: { color: theme.text, fontSize: 19, fontWeight: '700' },
  colors: { color: theme.dim, fontSize: 14 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
