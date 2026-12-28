import { createAudioPlayer } from "expo-audio";
import { clips } from "./clips";
const players = new Map<number, ReturnType<typeof createAudioPlayer>>();
export function sound(i: number) {
  try {
    const player = players.get(i) ?? createAudioPlayer({ uri: clips[i] });
    players.set(i, player);
    if (player.currentTime > 0)
      void player
        .seekTo(0)
        .then(() => player.play())
        .catch(() => {});
    else player.play();
  } catch {}
}
