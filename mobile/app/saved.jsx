import { useCallback, useState } from 'react';
import { Alert, FlatList, Linking, Text } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { cssFor } from '../../src/lib/catalog.js';
import { removeGradient, savedGradients } from '../src/store/gradients.js';
import { GradientPreview } from '../src/ui/GradientPreview.jsx';
import { Button } from '../src/ui/Button.jsx';
import { theme } from '../src/ui/theme.js';

export default function Saved() {
  const [items, setItems] = useState([]);
  useFocusEffect(useCallback(() => {
    let active = true;
    savedGradients().then(items => {
      if (active) setItems(items);
    }).catch(() => {
      if (active) Alert.alert('Could not load saved gradients');
    });
    return () => { active = false; };
  }, []));
  return (
    <FlatList
      contentContainerStyle={{ padding: 16, gap: 14 }}
      data={items}
      keyExtractor={cssFor}
      ListEmptyComponent={<Text style={{ color: theme.dim }}>Save a gradient to find it here.</Text>}
      ListFooterComponent={<Button label="Privacy policy" onPress={() => {
        Linking.openURL('https://gradientvault.github.io/privacy/').catch(() => {
          Alert.alert('Could not open the privacy policy');
        });
      }} />}
      renderItem={({ item }) => <GradientPreview gradient={item} actionLabel="Remove" action={async gradient => {
        await removeGradient(gradient);
        setItems(await savedGradients());
      }} />}
    />
  );
}
