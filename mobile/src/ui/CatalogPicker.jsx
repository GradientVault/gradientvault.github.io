import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { catalog, cssFor } from '../../../src/lib/siteCatalog.js';
import { collections } from '../../../src/lib/collections.js';
import { Button } from './Button.jsx';
import { theme } from './theme.js';

const themes = [{ name: 'All', gradients: catalog }, ...collections];

export function CatalogPicker({ onPick }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(themes[0]);
  const [query, setQuery] = useState('');
  const { width } = useWindowDimensions();
  const columns = width >= 960 ? 4 : width >= 650 ? 3 : width >= 350 ? 2 : 1;
  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return selected.gradients;
    const hex = term.startsWith('#') ? term : '#' + term;
    return selected.gradients.filter(g => g.name.toLowerCase().includes(term)
      || g.type.startsWith(term) || g.colors.some(color => color.toLowerCase().startsWith(hex)));
  }, [query, selected]);
  const close = () => setOpen(false);
  return (
    <>
      <Button label={`Browse ${catalog.length} gradients`} onPress={() => setOpen(true)} />
      <Modal visible={open} animationType="slide" onRequestClose={close}>
        <SafeAreaView style={styles.screen}>
          <View style={styles.header}>
            <Text style={styles.heading}>Collections</Text>
            <Button label="Close" onPress={close} />
          </View>
          <TextInput style={styles.input} placeholder="Name, type or HEX" accessibilityLabel="Find gradients"
            placeholderTextColor={theme.dim} autoCapitalize="none" autoCorrect={false}
            value={query} onChangeText={setQuery} />
          <View>
            <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filters}>
              {themes.map(item => (
                <Pressable key={item.name} accessibilityRole="button" accessibilityState={{ selected: selected === item }}
                  style={[styles.filter, selected === item && styles.active]}
                  onPress={() => { setSelected(item); setQuery(''); }}>
                  <Text style={{ color: selected === item ? theme.accent : theme.text }}>{item.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
          <Text style={styles.info}>{selected.name} · {results.length} found</Text>
          <FlatList key={columns + selected.name + query} numColumns={columns} data={results}
            keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
            keyExtractor={item => String(item.id)}
            ListEmptyComponent={<Text style={styles.info}>Try a different name or select All.</Text>}
            renderItem={({ item }) => (
              <View style={{ width: (100 / columns) + '%', padding: 5 }}>
                <Pressable accessibilityRole="button" accessibilityLabel={'Edit ' + item.name}
                  onPress={() => { onPick(item); close(); }} style={styles.tile}>
                  <View style={{ aspectRatio: 1.65, backgroundColor: item.colors[0], experimental_backgroundImage: cssFor(item) }} />
                  <Text style={styles.caption}>{item.name}</Text>
                </Pressable>
              </View>
            )} />
        </SafeAreaView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.bg, paddingHorizontal: 11 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 5 },
  heading: { color: theme.text, fontSize: 22, fontWeight: '700', flexShrink: 1 },
  input: { backgroundColor: theme.card, color: theme.text, margin: 5, paddingHorizontal: 14, minHeight: 46, borderRadius: 12 },
  filters: { gap: 8, padding: 5 },
  filter: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 22, borderWidth: 1, borderColor: theme.line },
  active: { borderColor: theme.accent, backgroundColor: '#4FD3FF14' },
  info: { color: theme.dim, margin: 6 },
  tile: { overflow: 'hidden', borderRadius: theme.radius, backgroundColor: theme.card },
  caption: { color: theme.text, padding: 10, fontWeight: '600' },
});
