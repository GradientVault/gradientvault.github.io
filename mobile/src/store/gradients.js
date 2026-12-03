import AsyncStorage from '@react-native-async-storage/async-storage';
import { cssFor } from '../../../src/lib/catalog.js';

const key = 'gradient-vault:saved:v1';
let pending = Promise.resolve();

export async function savedGradients() {
  await pending;
  return read();
}

async function read() {
  const value = await AsyncStorage.getItem(key);
  return value ? JSON.parse(value) : [];
}

function update(change) {
  const write = pending.then(async () => {
    await AsyncStorage.setItem(key, JSON.stringify(change(await read())));
  });
  pending = write.catch(() => {});
  return write;
}

export function saveGradient(gradient) {
  return update(items => [gradient, ...items.filter(item => cssFor(item) !== cssFor(gradient))]);
}

export function removeGradient(gradient) {
  return update(items => items.filter(item => cssFor(item) !== cssFor(gradient)));
}
