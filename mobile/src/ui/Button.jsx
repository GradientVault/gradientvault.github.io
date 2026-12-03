/**
 * One button, two weights.
 *
 * `primary` is the action the screen exists for, and there is never more than
 * one of them visible.
 *
 * FEEDBACK
 *
 * The first version dropped opacity to 0.85 while pressed and nothing else.
 * On a phone that is invisible: the finger covers the button, and by the time
 * it lifts the state is gone. Two changes make a press legible. The ripple is
 * what Android users already read as "that registered", and it spreads out
 * from under the finger rather than hiding beneath it. The scale and the
 * heavier dim are for platforms with no ripple, the web preview included.
 */

import { Pressable, StyleSheet, Text } from 'react-native';
import { theme } from './theme.js';

export function Button({ label, onPress, primary = false, disabled = false }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      android_ripple={{ color: primary ? '#08222C33' : '#FFFFFF22' }}
      style={({ pressed }) => [
        styles.base,
        primary ? styles.primary : styles.secondary,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <Text style={[styles.label, primary && styles.primaryLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: theme.radius,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden', // keeps the ripple inside the rounded corners
  },
  primary: { backgroundColor: theme.accent },
  secondary: { backgroundColor: theme.card, borderWidth: 1, borderColor: theme.line },
  pressed: { opacity: 0.6, transform: [{ scale: 0.97 }] },
  disabled: { opacity: 0.4 },
  label: { color: theme.text, fontSize: 15, fontWeight: '600' },
  primaryLabel: { color: '#08222C' },
});
