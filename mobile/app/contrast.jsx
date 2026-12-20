/**
 * Contrast.
 *
 * Two colours and what their ratio actually permits, in a sentence.
 *
 * Deliberately not a pass or fail badge. The same ratio means different things
 * for a heading and for a caption, and a badge invites people to stop reading
 * at its colour. The thresholds are WCAG 2: 3 for large text and interface
 * components, 4.5 for body text, 7 for AAA body text.
 *
 * Both colours are chosen with the OKLCH picker rather than typed. Typing a
 * hex code from memory was the first thing anybody complained about, and it is
 * a strange thing to ask of a colour app on a device with a touchscreen.
 */

import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { contrastRatio } from '../src/lib/palette.js';
import { Button } from '../src/ui/Button.jsx';
import { ColorField } from '../src/ui/ColorPicker.jsx';
import { theme } from '../src/ui/theme.js';

export default function Contrast() {
  const [foreground, setForeground] = useState('ffffff');
  const [background, setBackground] = useState('1ea7fd');

  const ratio = useMemo(
    () => contrastRatio(foreground, background),
    [foreground, background],
  );

  const swap = () => {
    setForeground(background);
    setBackground(foreground);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, theme.content]}>
      <ColorField label="Text color" hex={foreground} onChange={setForeground} />
      <ColorField label="Background" hex={background} onChange={setBackground} />

      <Button label="Swap them" onPress={swap} />

      <View style={[styles.sample, { backgroundColor: `#${background}` }]}>
        <Text style={[styles.sampleBig, { color: `#${foreground}` }]}>Large text</Text>
        <Text style={[styles.sampleSmall, { color: `#${foreground}` }]}>
          Body text, the size most of a screen is set in.
        </Text>
      </View>

      <Text style={styles.ratio}>{ratio.toFixed(2)}:1</Text>
      <Text style={styles.verdict}>{verdict(ratio)}</Text>

      {/*
        Said out loud because the first person to use this screen read the
        unchanged number after a swap as a hardcoded value. It is not: the WCAG
        formula divides the lighter luminance by the darker one, so it cannot
        tell which colour is the text. Swapping changes what you are looking at
        and never the ratio.
      */}
      <Text style={styles.dim}>
        Swapping does not change this number. Contrast is measured between two
        colors, not from one to the other, so the ratio is the same either way
        round.
      </Text>

      <View style={styles.rows}>
        <Row label="Body text (AA)" need={4.5} ratio={ratio} />
        <Row label="Body text (AAA)" need={7} ratio={ratio} />
        <Row label="Large text, UI (AA)" need={3} ratio={ratio} />
      </View>
    </ScrollView>
  );
}

function verdict(ratio) {
  if (ratio >= 7) return 'Clears every WCAG threshold, including AAA body text.';
  if (ratio >= 4.5) return 'Clears AA for body text, but not AAA.';
  if (ratio >= 3) return 'Only large text and interface components, not body text.';
  return 'Below every WCAG threshold.';
}

function Row({ label, need, ratio }) {
  const ok = ratio >= need;
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, { color: ok ? '#7BE3A1' : '#FF8A80' }]}>
        {ok ? 'passes' : `needs ${need}:1`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.bg },
  content: { padding: theme.space, gap: 14 },

  sample: { borderRadius: theme.radius, padding: 20, gap: 8 },
  sampleBig: { fontSize: 24, fontWeight: '700' },
  sampleSmall: { fontSize: 14, lineHeight: 20 },

  ratio: { color: theme.text, fontSize: 38, fontWeight: '700', fontVariant: ['tabular-nums'] },
  verdict: { color: theme.text, fontSize: 15, lineHeight: 21 },
  dim: { color: theme.dim, fontSize: 13, lineHeight: 19 },

  rows: { gap: 2, marginTop: 4, marginBottom: 20 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: theme.line,
  },
  rowLabel: { color: theme.dim, fontSize: 14 },
  rowValue: { fontSize: 14, fontWeight: '600' },
});
