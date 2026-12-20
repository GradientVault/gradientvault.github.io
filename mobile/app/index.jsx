import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { catalog } from '../../src/lib/siteCatalog.js';
import { saveGradient } from '../src/store/gradients.js';
import { Button } from '../src/ui/Button.jsx';
import { CatalogPicker } from '../src/ui/CatalogPicker.jsx';
import { ColorField } from '../src/ui/ColorPicker.jsx';
import { GradientPreview } from '../src/ui/GradientPreview.jsx';
import { theme } from '../src/ui/theme.js';

export default function Generate() {
  const [gradient, setGradient] = useState(catalog[0]);
  function shuffle() {
    const candidates = catalog.filter(item => item.type === gradient.type && item.id !== gradient.id);
    setGradient(candidates[Math.floor(Math.random() * candidates.length)]);
  }

  function change(values) {
    setGradient(current => ({ ...current, ...values, name: 'Custom gradient' }));
  }

  return (
    <ScrollView contentContainerStyle={theme.content}>
      <CatalogPicker onPick={setGradient} />
      <GradientPreview key={JSON.stringify(gradient)} gradient={gradient} action={saveGradient} actionLabel="Save" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Button label="Random gradient" onPress={shuffle} primary />
        <Button label={gradient.type === 'linear' ? 'Use radial' : 'Use linear'} onPress={() => change({ type: gradient.type === 'linear' ? 'radial' : 'linear' })} />
        <Button label="Reverse" onPress={() => change({ colors: [...gradient.colors].reverse() })} />
      </View>
      {gradient.type === 'linear' && (
        <View>
          <Text style={{ color: theme.text }}>Angle: {gradient.angle}°</Text>
          <Slider accessibilityLabel="Gradient angle" minimumValue={0} maximumValue={360} step={1}
            value={gradient.angle} onValueChange={angle => change({ angle })} minimumTrackTintColor={theme.accent} />
        </View>
      )}
      {gradient.colors.map((hex, index) => (
        <ColorField key={index} label={`Color ${index + 1}`} hex={hex.slice(1)}
          onChange={color => change({ colors: gradient.colors.map((value, position) => position === index ? '#' + color : value) })} />
      ))}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Button label="Add color" disabled={gradient.colors.length >= 8} onPress={() => change({ colors: [...gradient.colors, '#8B5CF6'] })} />
        <Button label="Remove last color" disabled={gradient.colors.length <= 2} onPress={() => change({ colors: gradient.colors.slice(0, -1) })} />
      </View>
    </ScrollView>
  );
}
