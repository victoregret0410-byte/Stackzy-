import { useEffect, useState } from "react";
import { Animated, View, Text, Pressable, Easing } from "react-native";
import { HEIGHT, WIDTH, names, type Grid } from "./game";
const palette = [
  ["#FF6983", "#BE365D"],
  ["#FFD660", "#D6922D"],
  ["#48EAB7", "#119C82"],
  ["#63BCFF", "#3974DC"],
  ["#BD90FF", "#754CFA"],
  ["#FF9851", "#CE572D"],
];
const shapes = ["♥", "★", "◆", "●", "▲", "+"];
export function Ball({
  id,
  size,
  marks = false,
  face = false,
}: {
  id: number;
  size: number;
  marks?: boolean;
  face?: boolean;
}) {
  const [fill, shade] = palette[id];
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size,
        backgroundColor: shade,
        alignItems: "center",
      }}
    >
      <View
        style={{
          width: size * 0.98,
          height: size * 0.9,
          borderRadius: size,
          backgroundColor: fill,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View
          style={{
            position: "absolute",
            top: "12%",
            left: "19%",
            width: "29%",
            height: "15%",
            borderRadius: size,
            backgroundColor: "#FFFFFF9C",
            transform: [{ rotate: "-27deg" }],
          }}
        />
        {marks ? (
          <Text
            style={{
              fontWeight: "900",
              color: "#172041",
              fontSize: size * 0.44,
              marginTop: size * 0.07,
            }}
          >
            {shapes[id]}
          </Text>
        ) : face ? (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: size * 0.07,
              marginTop: size * 0.16,
            }}
          >
            {[0, 1, 2].map((n) => (
              <View
                key={n}
                style={
                  n === 1
                    ? {
                        width: size * 0.19,
                        height: size * 0.105,
                        marginTop: size * 0.09,
                        borderBottomLeftRadius: size,
                        borderBottomRightRadius: size,
                        borderColor: "#1C2043",
                        borderWidth: size * 0.04,
                        borderTopWidth: 0,
                      }
                    : {
                        width: size * 0.073,
                        height: size * 0.13,
                        backgroundColor: "#1C2043",
                        borderRadius: size,
                      }
                }
              />
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}
function Token({
  x,
  y,
  id,
  s,
  hit,
  marks,
  motion,
}: {
  x: number;
  y: number;
  id: number;
  s: number;
  hit: boolean;
  marks: boolean;
  motion: boolean;
}) {
  const [pos] = useState(() => new Animated.Value(motion ? -1 : y));
  const [scale] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (!motion) {
      pos.setValue(y);
      return;
    }
    const a = Animated.timing(pos, {
      toValue: y,
      duration: 160,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [y, motion, pos]);
  useEffect(() => {
    if (!hit || !motion) return;
    const a = Animated.sequence([
      Animated.timing(scale, {
        toValue: 1.19,
        duration: 85,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      }),
    ]);
    a.start();
    return () => a.stop();
  }, [hit, scale, motion]);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: x * s,
        top: 0,
        width: s,
        height: s,
        alignItems: "center",
        justifyContent: "center",
        transform: [{ translateY: Animated.multiply(pos, s) }, { scale }],
      }}
    >
      <Ball id={id} size={s * 0.85} marks={marks} />
    </Animated.View>
  );
}
export function Board({
  grid,
  s,
  hit,
  marks,
  motion,
  onPlay,
  theme,
}: {
  grid: Grid;
  s: number;
  hit: number[];
  marks: boolean;
  motion: boolean;
  onPlay: (x: number) => void;
  theme: boolean;
}) {
  return (
    <View
      style={{
        padding: 8,
        backgroundColor: theme ? "#593582" : "#293960",
        borderRadius: 24,
        borderTopWidth: 2,
        borderTopColor: theme ? "#9863DD" : "#435786",
      }}
    >
      <View
        style={{
          width: s * WIDTH,
          height: s * HEIGHT,
          flexDirection: "row",
          overflow: "hidden",
        }}
      >
        {grid.map((c, x) => (
          <Pressable
            key={x}
            accessibilityRole="button"
            accessibilityLabel={`Colonne ${x + 1}, ${c.length} sur 8. ${c.map((p) => names[p.color]).join(", ")}`}
            onPress={() => onPlay(x)}
            style={({ pressed }) => ({
              width: s,
              borderRadius: s,
              backgroundColor: pressed ? "#7B92F177" : "transparent",
            })}
          >
            {Array.from({ length: HEIGHT }, (_, i) => (
              <View
                key={i}
                style={{
                  width: s,
                  height: s,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <View
                  style={{
                    height: s * 0.88,
                    width: s * 0.88,
                    borderRadius: s,
                    backgroundColor: theme ? "#291D4E" : "#101936",
                    borderBottomWidth: 2,
                    borderColor: theme ? "#8556AE" : "#40527F",
                  }}
                />
              </View>
            ))}
          </Pressable>
        ))}
        {grid.flatMap((c, x) =>
          c.map((p, i) => (
            <Token
              key={p.id}
              x={x}
              y={HEIGHT - 1 - i}
              id={p.color}
              s={s}
              hit={hit.includes(p.id)}
              marks={marks}
              motion={motion}
            />
          )),
        )}
      </View>
    </View>
  );
}
