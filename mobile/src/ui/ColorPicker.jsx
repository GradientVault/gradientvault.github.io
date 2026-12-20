/**
 * ============================================================================
 *  PICK A COLOUR, IN OKLCH
 * ============================================================================
 *
 *  Three sliders: lightness, chroma, hue. Plus a hex field, because somebody
 *  arriving with a brand colour in their hand wants to paste it, not hunt for
 *  it.
 *
 *  WHY OKLCH AND NOT HSL
 *
 *  In HSL, holding lightness and sweeping hue walks through colours that look
 *  nothing alike in brightness: yellow at 50% reads far lighter than blue at
 *  50%. In OKLCH the lightness axis means what it says, so the hue slider
 *  sweeps a row of colours that all weigh the same. On a contrast screen that
 *  matters more than usual, because the number being measured is exactly the
 *  thing HSL misrepresents.
 *
 *  WHY THE CHROMA SLIDER MOVES ITS OWN CEILING
 *
 *  sRGB cannot hold the same chroma at every lightness and hue: a deep blue
 *  reaches much further than a pale yellow. `maxChroma` asks where the edge is
 *  for the current L and H, and the slider ends there. A fixed 0 to 0.37 range
 *  would spend most of its travel outside the gamut, where every position
 *  renders as the same clipped colour and the slider appears to stop working.
 * ============================================================================
 */

import { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { hexToOklch, oklchToHex, maxChroma } from '../lib/oklch.js';
import { isDark } from '../lib/palette.js';
import { Button } from './Button.jsx';
import { theme } from './theme.js';

/** Six hex digits, or null. Strict: a half-typed value is not a colour. */
export function cleanHex(value) {
  const body = String(value).trim().replace(/^#/, '').toLowerCase();
  if (/^[0-9a-f]{3}$/.test(body)) {
    return body.split('').map((digit) => digit + digit).join('');
  }
  return /^[0-9a-f]{6}$/.test(body) ? body : null;
}

/** Stops along one axis, for the gradient under a slider. */
function track(make, steps = 12) {
  return Array.from({ length: steps + 1 }, (_, index) => `#${make(index / steps)}`);
}

export function ColorPicker({ visible, initial, title, onCancel, onPick }) {
  const insets = useSafeAreaInsets();
  const start = useMemo(() => hexToOklch(initial), [initial]);

  const [L, setL] = useState(start.L);
  const [C, setC] = useState(start.C);
  const [H, setH] = useState(start.h);
  const [typed, setTyped] = useState(null);

  const hex = oklchToHex(L, C, H);
  const ceiling = Math.max(0.02, maxChroma(L, H));

  const applyTyped = (value) => {
    setTyped(value);
    const parsed = cleanHex(value);
    if (!parsed) return;
    const lch = hexToOklch(parsed);
    setL(lch.L);
    setC(lch.C);
    setH(lch.h);
  };

  /*
   * The field shows what was typed while it is being typed, and the slider
   * value the rest of the time. Without that, every keystroke would be
   * overwritten by the round trip through OKLCH and back, and the field would
   * fight the person using it.
   */
  const fieldValue = typed ?? `#${hex.toUpperCase()}`;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onCancel}>
      <View style={[styles.backdrop, { paddingLeft: insets.left, paddingRight: insets.right, paddingBottom: insets.bottom }]}>
        <View style={styles.sheet}>
          <ScrollView contentContainerStyle={styles.body}>
            <Text style={styles.title}>{title}</Text>

            <View style={[styles.preview, { backgroundColor: `#${hex}` }]}>
              <Text style={[styles.previewHex, { color: isDark(hex) ? '#fff' : '#000' }]}>
                #{hex.toUpperCase()}
              </Text>
            </View>

            <TextInput
              value={fieldValue}
              onChangeText={applyTyped}
              onBlur={() => setTyped(null)}
              autoCapitalize="characters"
              autoCorrect={false}
              style={styles.input}
              placeholder="#000000"
              placeholderTextColor={theme.dim}
            />

            <Axis
              label="Lightness"
              value={L}
              min={0}
              max={1}
              onChange={(next) => { setTyped(null); setL(next); }}
              readout={`${Math.round(L * 100)}%`}
              colors={track((t) => oklchToHex(t, C, H))}
            />

            <Axis
              label="Chroma"
              value={Math.min(C, ceiling)}
              min={0}
              max={ceiling}
              onChange={(next) => { setTyped(null); setC(next); }}
              readout={C.toFixed(3)}
              colors={track((t) => oklchToHex(L, t * ceiling, H))}
              note={`sRGB runs out at ${ceiling.toFixed(3)} for this lightness and hue`}
            />

            <Axis
              label="Hue"
              value={H}
              min={0}
              max={360}
              onChange={(next) => { setTyped(null); setH(next); }}
              readout={`${Math.round(H)}°`}
              colors={track((t) => oklchToHex(L, C, t * 360), 24)}
            />

            <View style={styles.actions}>
              <View style={styles.grow}>
                <Button label="Use this color" primary onPress={() => onPick(hex)} />
              </View>
              <Button label="Cancel" onPress={onCancel} />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function Axis({ label, value, min, max, onChange, readout, colors, note }) {
  return (
    <View style={styles.axis}>
      <View style={styles.axisHead}>
        <Text style={styles.axisLabel}>{label}</Text>
        <Text style={styles.axisValue}>{readout}</Text>
      </View>

      <View style={styles.trackWrap}>
        <LinearGradient
          colors={colors}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.track}
        />
        <Slider
          value={value}
          minimumValue={min}
          maximumValue={max}
          onValueChange={onChange}
          style={styles.slider}
          minimumTrackTintColor="transparent"
          maximumTrackTintColor="transparent"
          thumbTintColor={theme.text}
        />
      </View>

      {note && <Text style={styles.note}>{note}</Text>}
    </View>
  );
}

/** The row that opens the picker: a swatch, a label and the current value. */
export function ColorField({ label, hex, onChange }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label}, currently #${hex.toUpperCase()}`}
        android_ripple={{ color: '#FFFFFF22' }}
        style={({ pressed }) => [styles.field, pressed && { opacity: 0.6 }]}
      >
        <View style={[styles.chip, { backgroundColor: `#${hex}` }]} />
        <View style={styles.grow}>
          <Text style={styles.fieldLabel}>{label}</Text>
          <Text style={styles.fieldValue}>#{hex.toUpperCase()}</Text>
        </View>
        <Text style={styles.fieldHint}>Change</Text>
      </Pressable>

      {/*
        Mounted only while open, so each visit starts from the current colour.
        Keeping it mounted would hold the sliders where they were left, and a
        picker that opens on yesterday's value is a small lie about state.
      */}
      {open && (
        <ColorPicker
          visible
          initial={hex}
          title={label}
          onCancel={() => setOpen(false)}
          onPick={(next) => {
            onChange(next);
            setOpen(false);
          }}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: '#000000AA', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: theme.bg,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    maxHeight: '92%',
  },
  body: { padding: theme.space, gap: 16 },
  title: { color: theme.text, fontSize: 18, fontWeight: '600' },

  preview: {
    height: 96,
    borderRadius: theme.radius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewHex: { fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] },

  input: {
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.line,
    borderRadius: theme.radius,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: theme.text,
    fontSize: 16,
    fontVariant: ['tabular-nums'],
  },

  axis: { gap: 6 },
  axisHead: { flexDirection: 'row', justifyContent: 'space-between' },
  axisLabel: { color: theme.dim, fontSize: 13 },
  axisValue: { color: theme.text, fontSize: 13, fontVariant: ['tabular-nums'] },

  trackWrap: { justifyContent: 'center' },
  track: { height: 14, borderRadius: 7, marginHorizontal: 8 },
  // The slider sits on top of the gradient with both of its own tracks made
  // transparent, so the thumb rides the colours instead of a grey bar.
  slider: { position: 'absolute', left: 0, right: 0, height: 40 },

  note: { color: theme.dim, fontSize: 11 },

  actions: { flexDirection: 'row', gap: 10, paddingTop: 4, paddingBottom: 12 },
  grow: { flex: 1 },

  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.line,
    borderRadius: theme.radius,
    padding: 12,
  },
  chip: { width: 44, height: 44, borderRadius: 10 },
  fieldLabel: { color: theme.dim, fontSize: 12 },
  fieldValue: { color: theme.text, fontSize: 16, fontWeight: '600', fontVariant: ['tabular-nums'] },
  fieldHint: { color: theme.accent, fontSize: 13, fontWeight: '600' },
});
