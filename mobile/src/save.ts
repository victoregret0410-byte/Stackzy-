import AsyncStorage from "@react-native-async-storage/async-storage";
import { start, valid } from "./game";
export const fresh = () => ({
  game: start(),
  best: 0,
  sound: true,
  motion: true,
  marks: false,
  theme: false,
  until: 0,
});
export type Save = ReturnType<typeof fresh>;
const key = "stackzy-v1";
export async function load() {
  const raw = await AsyncStorage.getItem(key);
  const initial = fresh();
  if (!raw) return initial;
  const data = JSON.parse(raw);
  if (
    !valid(data?.game) ||
    !Number.isSafeInteger(data.best) ||
    data.best < data.game.score
  )
    throw Error();
  for (const k of Object.keys(initial) as (keyof Save)[])
    if (typeof data[k] !== typeof initial[k]) throw Error();
  return data as Save;
}
let queue = Promise.resolve();
export function persist(save: Save) {
  queue = queue
    .catch(() => {})
    .then(() => AsyncStorage.setItem(key, JSON.stringify(save)));
  return queue;
}
