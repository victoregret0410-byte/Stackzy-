import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
  AppState,
} from "react-native";
import {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Board, Ball } from "./src/Board";
import {
  echo,
  forecasts,
  full,
  level,
  names,
  play,
  start,
  type Grid,
} from "./src/game";
import { fresh, load, persist, type Save } from "./src/save";
import { sound } from "./src/sounds";
import { ads, shop, offer, buy, reward, privacy } from "./src/shop";

const mint = "#67F5D0",
  white = "#F4F7FF",
  muted = "#BECBEF";
type Page = "home" | "game" | "pause" | "end" | "help" | "settings" | "confirm";
function Button({
  title,
  on,
  primary = false,
  disabled = false,
}: {
  title: string;
  on: () => void;
  primary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={on}
      style={({ pressed }) => [
        s.button,
        primary && { backgroundColor: mint },
        (disabled || pressed) && { opacity: 0.55 },
      ]}
    >
      <Text
        style={{
          color: primary ? "#0B2735" : white,
          fontWeight: "800",
          fontSize: 16,
          textAlign: "center",
        }}
      >
        {title}
      </Text>
    </Pressable>
  );
}
function Logo({ small = false }: { small?: boolean }) {
  return (
    <Text
      style={{
        color: white,
        fontSize: small ? 27 : 50,
        letterSpacing: small ? -1 : -2.5,
        fontWeight: "900",
      }}
    >
      Stack<Text style={{ color: mint }}>zy</Text>
    </Text>
  );
}
const wait = (n: number) => new Promise((resolve) => setTimeout(resolve, n));
function Screen() {
  const [data, set] = useState(fresh),
    [ready, readySet] = useState(false),
    [page, go] = useState<Page>("home");
  const [error, warn] = useState(""),
    [msg, say] = useState(""),
    [grid, show] = useState<Grid | null>(null),
    [hit, pop] = useState<number[]>([]);
  const [owned, own] = useState(false),
    [price, tag] = useState<string>(),
    [working, work] = useState(false);
  const [back, returnTo] = useState<Page>("home");
  const busy = useRef(false),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const { game: g } = data;
  const { width, height } = useWindowDimensions(),
    ins = useSafeAreaInsets();
  const h = height - ins.top - ins.bottom;
  const compact = h < 690;
  const cell = Math.max(
    22,
    Math.floor(Math.min(66, (width - 38) / 6, (h - (compact ? 215 : 263)) / 8)),
  );
  const w = cell * 6 + 16;
  const active = !!g.moves && !full(g.columns);
  const [clock, tick] = useState(Date.now);
  useEffect(() => {
    if (data.until <= clock) return;
    const id = setTimeout(
      () => tick(Date.now()),
      Math.max(0, data.until - Date.now() + 10),
    );
    return () => clearTimeout(id);
  }, [data.until, clock]);
  const premium = owned || data.until > clock;
  const theme = premium && data.theme;
  function note(t: string, ms = 1800) {
    clearTimeout(timer.current);
    say(t);
    timer.current = setTimeout(() => say(""), ms);
  }
  useEffect(() => {
    load()
      .then(set)
      .catch(() => warn("Sauvegarde inaccessible"))
      .finally(() => readySet(true));
    if (shop)
      offer()
        .then((o) => {
          own(o.owned);
          tag(o.price);
        })
        .catch(() => {});
    const sub = AppState.addEventListener("change", (v) => {
      if (v !== "active") go((p) => (p === "game" ? "pause" : p));
    });
    return () => {
      sub.remove();
      clearTimeout(timer.current);
    };
  }, []);
  function save(changes: Partial<Save>) {
    const next = { ...data, ...changes };
    set(next);
    persist(next)
      .then(() => warn(""))
      .catch(() => warn("Partie non sauvegardée"));
  }
  function reset() {
    if (busy.current) return;
    save({ game: start() });
    go("game");
    say("");
  }
  function menu(p: Page) {
    if (!busy.current && !working) {
      returnTo(page);
      go(p);
      say("");
    }
  }
  function fx(i: number) {
    if (data.sound) sound(i);
  }
  async function move(x: number) {
    if (busy.current) return;
    const result = play(g, x);
    if (!result) {
      note("Colonne pleine");
      return;
    }
    busy.current = true;
    const { game, frames } = result;
    save({ game, best: Math.max(data.best, game.score) });
    say("");
    fx(0);
    for (const [i, f] of frames.entries()) {
      show(f.grid);
      if (data.motion) await wait(172);
      if (!f.gain) break;
      fx(Math.min(3, 1 + i));
      note((i ? "Combo ×" + (i + 1) + "   " : "") + "+" + f.gain + " pts");
      if (data.motion) {
        pop(f.hit);
        await wait(200);
        pop([]);
      }
    }
    show(null);
    if (full(game.columns)) {
      fx(4);
      go("end");
    } else if (level(game.score) > level(g.score))
      note("Niveau " + level(game.score) + " !");
    else if (game.echo === 3 && g.echo < 3)
      note("Écho prêt ! Échange et prévois ton coup");
    busy.current = false;
  }
  async function shopAction(action: "restore" | "buy" | "ad" | "privacy") {
    work(true);
    try {
      if (action === "privacy") {
        await privacy();
        return;
      }
      if (action === "ad") {
        if (await reward()) {
          save({ theme: true, until: Date.now() + 86400000 });
          note("Aurore activée pour 24 h");
        } else note("Vidéo indisponible ou interrompue");
      } else {
        const ok = await buy(action === "restore");
        own(ok);
        if (ok) save({ theme: true });
        note(ok ? "Aurore débloquée" : "Aucun achat trouvé");
      }
    } catch {
      note("Action annulée ou indisponible");
    } finally {
      work(false);
    }
  }
  const title = {
    home: "",
    pause: "Pause",
    confirm: "Recommencer ?",
    game: "",
    help: "Comment jouer",
    settings: "Réglages",
    end: "Grille pleine !",
  }[page];
  const hint =
    msg ||
    (g.vision
      ? "Écho · Points prévus par colonne"
      : !g.moves
        ? "Touche une colonne pour jouer"
        : g.moves < 6
          ? "Aligne 3 boules de même couleur"
          : g.echo === 3
            ? "Écho prêt · touche pour échanger"
            : "Aligne 3 boules pour charger l’Écho");
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: theme ? "#191134" : "#0B1027" }}
    >
      <StatusBar style="light" />
      {!ready ? (
        <View style={s.center}>
          <Logo />
        </View>
      ) : page === "game" ? (
        <View style={[s.center, { gap: compact ? 5 : 10 }]}>
          <View style={[s.row, { width: w }]}>
            <Logo small />
            <Text style={s.label}>NIV. {level(g.score)}</Text>
            <Pressable
              accessibilityLabel="Pause"
              accessibilityRole="button"
              onPress={() => {
                if (!busy.current) go("pause");
              }}
              style={s.icon}
            >
              <View
                style={{
                  width: 13,
                  height: 16,
                  borderLeftWidth: 4,
                  borderRightWidth: 4,
                  borderColor: white,
                }}
              />
            </Pressable>
          </View>
          <View style={{ width: w, gap: 5 }}>
            <View style={s.row}>
              <Text style={[s.bold, { fontSize: compact ? 20 : 26 }]}>
                {g.score} pts
              </Text>
              <Text style={s.label}>RECORD {data.best}</Text>
            </View>
            <View
              style={{ backgroundColor: "#303B68", height: 5, borderRadius: 6 }}
            >
              <View
                style={{
                  width: ((g.score % 600) / 6 + "%") as `${number}%`,
                  height: 5,
                  backgroundColor: mint,
                  borderRadius: 6,
                }}
              />
            </View>
          </View>
          <View style={{ width: w, height: 24, justifyContent: "center" }}>
            {g.vision && !grid ? (
              <View style={{ flexDirection: "row", paddingHorizontal: 8 }}>
                {forecasts(g).map((v, i) => (
                  <Text
                    key={i}
                    style={{
                      width: cell,
                      textAlign: "center",
                      color: v ? mint : muted,
                      fontWeight: "900",
                    }}
                  >
                    {v === null ? "×" : v ? "+" + v : "·"}
                  </Text>
                ))}
              </View>
            ) : (
              <Text
                accessibilityLiveRegion="polite"
                style={[
                  s.info,
                  {
                    fontSize: msg.startsWith("Combo") ? 18 : 13,
                    color: msg ? mint : muted,
                    fontWeight: "700",
                  },
                ]}
              >
                {error || hint}
              </Text>
            )}
          </View>
          <Board
            s={cell}
            grid={grid ?? g.columns}
            hit={hit}
            motion={data.motion}
            marks={data.marks}
            theme={theme}
            onPlay={move}
          />
          <View
            style={[
              s.row,
              {
                width: w,
                backgroundColor: "#1A2547",
                paddingHorizontal: 13,
                borderRadius: 22,
                height: compact ? 62 : 78,
              },
            ]}
          >
            <View
              accessible
              accessibilityLabel={"À jouer " + names[g.current]}
              style={s.inline}
            >
              <Ball
                size={compact ? 34 : 43}
                id={g.current}
                face
                marks={data.marks}
              />
              <Text style={[s.label, { fontSize: 11, color: mint }]}>
                À jouer
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Écho"
              style={[
                s.echo,
                (g.vision || g.echo === 3) && { backgroundColor: mint },
              ]}
              onPress={() => {
                if (busy.current) return;
                if (!g.vision && g.echo !== 3) {
                  note(
                    "Efface des boules sur " +
                      (3 - g.echo) +
                      " coup(s) de plus",
                  );
                  return;
                }
                save({ game: echo(g) });
                fx(2);
              }}
            >
              <Text
                style={{
                  fontWeight: "900",
                  color: g.vision || g.echo === 3 ? "#101933" : white,
                  fontSize: 13,
                }}
              >
                {g.vision ? "⇄ Inverser" : "⇄ Écho"}
              </Text>
              <View style={{ flexDirection: "row", gap: 4 }}>
                {[1, 2, 3].map((i) => (
                  <View
                    key={i}
                    style={{
                      height: 5,
                      width: 12,
                      borderRadius: 4,
                      backgroundColor:
                        g.echo === 3
                          ? "#0B3242"
                          : i <= g.echo
                            ? mint
                            : "#5F709A",
                    }}
                  />
                ))}
              </View>
            </Pressable>
            <View
              accessible
              accessibilityLabel={"Ensuite " + names[g.next]}
              style={s.inline}
            >
              <Ball size={compact ? 24 : 30} id={g.next} marks={data.marks} />
              <Text style={[s.label, { fontSize: 11 }]}>Après</Text>
            </View>
          </View>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "center",
            alignItems: "center",
            padding: 20,
          }}
        >
          <View style={{ width: "100%", maxWidth: 360, gap: 12 }}>
            {page === "home" ? (
              <>
                <View
                  style={{ alignItems: "center", gap: 10, marginBottom: 15 }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "flex-end",
                      gap: 4,
                    }}
                  >
                    <Ball size={54} id={0} />
                    <View style={{ marginBottom: 22 }}>
                      <Ball size={82} id={2} face />
                    </View>
                    <Ball size={54} id={1} />
                  </View>
                  <Logo />
                  <Text style={s.info}>
                    Aligne. Enchaîne. Déclenche l’Écho.
                  </Text>
                </View>
                <View style={s.panel}>
                  <Text style={s.label}>TON RECORD</Text>
                  <Text style={s.heading}>{data.best} pts</Text>
                </View>
                <Button
                  primary
                  title={active ? "Continuer · " + g.score + " pts" : "Jouer"}
                  on={() => (active ? go("game") : reset())}
                />
                {active && (
                  <Button title="Nouvelle partie" on={() => menu("confirm")} />
                )}
                <Button title="Comment jouer" on={() => menu("help")} />
                <Button title="Réglages" on={() => menu("settings")} />
              </>
            ) : (
              <>
                <Text style={s.heading}>{title}</Text>
                {page === "help" && (
                  <>
                    <View style={s.panel}>
                      <Text style={s.bold}>01 Choisis ta colonne</Text>
                      <Text style={s.info}>
                        Touche une colonne pour empiler la boule. Aligne au
                        moins 3 boules identiques en ligne, en colonne ou en
                        diagonale.
                      </Text>
                      <Text style={s.bold}>02 Provoque une cascade</Text>
                      <Text style={s.info}>
                        Chaque boule vaut 10 points. Après la chute, la deuxième
                        vague rapporte le double, la troisième le triple…
                      </Text>
                      <Text style={s.bold}>03 Déclenche l’Écho</Text>
                      <Text style={s.info}>
                        Marque des points sur 3 coups, même espacés. Touche Écho
                        pour échanger les deux boules. Inverse-les à volonté
                        avant de jouer pour comparer les gains possibles
                        au-dessus de chaque colonne, combos inclus.
                      </Text>
                      <Text style={s.info}>
                        Un niveau tous les 600 points. Une couleur de plus aux
                        niveaux 3 et 5. La partie se termine quand la grille
                        reste pleine.
                      </Text>
                    </View>
                    <Button primary title="Retour" on={() => go(back)} />
                  </>
                )}
                {page === "settings" && (
                  <>
                    {(["sound", "motion", "marks"] as const).map((k, i) => (
                      <Button
                        key={k}
                        disabled={working}
                        title={
                          ["Sons", "Animations", "Symboles sur les boules"][i] +
                          " · " +
                          (data[k] ? "Oui" : "Non")
                        }
                        on={() => save({ [k]: !data[k] })}
                      />
                    ))}
                    {premium && (
                      <Button
                        title={"Thème · " + (theme ? "Aurore" : "Nuit")}
                        on={() => save({ theme: !data.theme })}
                      />
                    )}
                    {ads && !premium && (
                      <Button
                        disabled={working}
                        title="Aurore 24 h · Voir une publicité"
                        on={() => shopAction("ad")}
                      />
                    )}
                    {shop && !owned && price && (
                      <Button
                        disabled={working}
                        title={"Aurore à vie · " + price}
                        on={() => shopAction("buy")}
                      />
                    )}
                    {shop && (
                      <Button
                        disabled={working}
                        title="Restaurer les achats"
                        on={() => shopAction("restore")}
                      />
                    )}
                    {ads && (
                      <Button
                        disabled={working}
                        title="Confidentialité des annonces"
                        on={() => shopAction("privacy")}
                      />
                    )}
                    <Text style={s.info}>
                      {working
                        ? "Chargement…"
                        : msg || "La partie est enregistrée sur cet appareil."}
                    </Text>
                    <Button
                      primary
                      disabled={working}
                      title="Retour"
                      on={() => go(back)}
                    />
                  </>
                )}
                {page === "confirm" && (
                  <>
                    <Text style={s.info}>
                      La partie en cours sera remplacée. Ton record sera
                      conservé.
                    </Text>
                    <Button
                      title="Garder ma partie"
                      primary
                      on={() => go(back)}
                    />
                    <Button title="Recommencer" on={reset} />
                  </>
                )}
                {(page === "pause" || page === "end") && (
                  <>
                    <View style={s.panel}>
                      <Text style={s.heading}>{g.score} pts</Text>
                      <Text style={s.label}>
                        RECORD {data.best} · NIVEAU {level(g.score)}
                      </Text>
                      <Text style={s.info}>
                        {g.cleared} boules effacées en {g.moves} coups
                      </Text>
                      {g.bestChain > 1 && (
                        <Text style={s.bold}>
                          Meilleur combo ×{g.bestChain}
                        </Text>
                      )}
                    </View>
                    {page === "pause" ? (
                      <>
                        <Button
                          primary
                          title="Reprendre"
                          on={() => go("game")}
                        />
                        <Button
                          title="Recommencer"
                          on={() => menu("confirm")}
                        />
                      </>
                    ) : (
                      <Button primary title="Rejouer" on={reset} />
                    )}
                    <Button title="Réglages" on={() => menu("settings")} />
                    <Button title="Accueil" on={() => go("home")} />
                  </>
                )}
              </>
            )}
            {!!error && <Text style={s.info}>{error}</Text>}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
export default function App() {
  return (
    <SafeAreaProvider>
      <Screen />
    </SafeAreaProvider>
  );
}
const s = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  inline: { flexDirection: "row", alignItems: "center", gap: 6 },
  icon: {
    height: 44,
    width: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#202E51",
  },
  panel: {
    backgroundColor: "#182447",
    borderRadius: 24,
    gap: 9,
    padding: 20,
    alignItems: "center",
  },
  label: { fontSize: 13, color: muted, letterSpacing: 0.6, fontWeight: "800" },
  info: { fontSize: 15, color: muted, lineHeight: 21, textAlign: "center" },
  bold: { fontSize: 17, fontWeight: "800", color: white },
  heading: {
    fontWeight: "900",
    fontSize: 30,
    textAlign: "center",
    color: white,
  },
  button: {
    backgroundColor: "#202D51",
    minHeight: 53,
    justifyContent: "center",
    borderRadius: 19,
    padding: 12,
  },
  echo: {
    backgroundColor: "#34436D",
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    width: 76,
    height: 49,
  },
});
