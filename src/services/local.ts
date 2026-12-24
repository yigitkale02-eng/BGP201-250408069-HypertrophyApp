import AsyncStorage from '@react-native-async-storage/async-storage';
export const readLocal = async <T>(key: string, fallback: T): Promise<T> => {
  const json = await AsyncStorage.getItem('kf.v3.' + key);
  return json ? (JSON.parse(json) as T) : fallback;
};
export const writeLocal = (key: string, data: unknown) => AsyncStorage.setItem('kf.v3.' + key, JSON.stringify(data));
