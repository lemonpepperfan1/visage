import AsyncStorage from '@react-native-async-storage/async-storage';

const RENDER_COUNT_KEY = '@visage_render_count';
const FREE_RENDER_LIMIT = 2;

export const getRenderCount = async () => {
  try {
    const value = await AsyncStorage.getItem(RENDER_COUNT_KEY);
    return value !== null ? parseInt(value, 10) : 0;
  } catch {
    return 0;
  }
};

export const incrementRenderCount = async () => {
  try {
    const current = await getRenderCount();
    const next = current + 1;
    await AsyncStorage.setItem(RENDER_COUNT_KEY, String(next));
    return next;
  } catch {
    return 0;
  }
};

export const getRemainingFreeRenders = async () => {
  const count = await getRenderCount();
  return Math.max(0, FREE_RENDER_LIMIT - count);
};

export const hasReachedFreeLimit = async () => {
  const count = await getRenderCount();
  return count >= FREE_RENDER_LIMIT;
};

export const resetRenderCount = async () => {
  try {
    await AsyncStorage.removeItem(RENDER_COUNT_KEY);
  } catch {}
};

export { FREE_RENDER_LIMIT };
