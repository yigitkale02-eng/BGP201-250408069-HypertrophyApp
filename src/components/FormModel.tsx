import { useEffect, useMemo, useId, useState } from 'react';
import { View, Text } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Stop, G, Path, Ellipse, Circle, Rect, Line } from 'react-native-svg';
import { blend, motion, offset, type Point, type Pose, type Side } from '../utils/formMotion';
import { useTraining } from '../context/WorkoutContext';
import type { Exercise } from '../types';
import { C, U } from '../constants/theme';
import { Action, Button } from './Ui';

type Scene = ReturnType<typeof motion>;
function camera(scene: Scene, female: boolean) {
  const angle = scene.captured ? 0 : scene.wide ? 1.1 : 0.39;
  const project = ([x, y, z]: Point): Point => [
    x * Math.cos(angle) - z * Math.sin(angle),
    -y + z * 0.09 + x * 0.025,
    z * Math.cos(angle) + x * Math.sin(angle),
  ];
  function view(p: Pose) {
    const side = p.side.map((part, i) => {
      const b = { ...part };
      if (scene.captured) {
        const other = p.side[1 - i];
        if (female) {
          const old = b.shoulder;
          b.shoulder = blend(old, other.shoulder, 0.065);
          b.hip = blend(b.hip, other.hip, -0.055);
        }
      }
      for (const k of Object.keys(b) as (keyof Side)[]) b[k] = project(b[k]);
      return b;
    });
    return { head: project(p.head), side: side.sort((a, b) => a.hip[2] + a.shoulder[2] - b.hip[2] - b.shoulder[2]) };
  }
  const points: Point[] = [];
  for (let i = 0; i <= 16; i++) {
    const p = view(scene.frame(i / 16, female));
    points.push(p.head, ...p.side.flatMap((part) => Object.values(part)));
  }
  const x = points.map((p) => p[0]),
    y = points.map((p) => p[1]),
    x0 = Math.min(...x) - 24,
    x1 = Math.max(...x) + 24,
    y0 = Math.min(...y) - 24,
    y1 = Math.max(...y) + 17;
  return { view, x0, x1, y0, y1, box: [x0, y0, x1 - x0, y1 - y0].join(' ') };
}
const colors = {
  suit: ['#4a5262', '#262d3e', '#141826', '#0b0e16'],
  red: ['#ff8b86', '#fe444e', '#bf152b', '#650d20'],
  metal: ['#c3cdda', '#838e9d', '#4a5567', '#1a2132'],
  skin: ['#ffd7b6', '#dba080', '#b46a53', '#69382f'],
  hair: ['#574038', '#382722', '#221918', '#130f12'],
  white: ['#fafbff', '#d7dfe9', '#99a8bc', '#58677e'],
};
type Tone = keyof typeof colors;
function Figure({ scene, female, t, cam }: { scene: Scene; female: boolean; t: number; cam: ReturnType<typeof camera> }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const ref = (s: string) => 'url(#' + id + s + ')';
  const {
    side: [back, near],
    head,
  } = cam.view(scene.frame(t, female));
  const hip = blend(back.hip, near.hip, 0.5),
    shoulder = blend(back.shoulder, near.shoulder, 0.5);
  const size = female ? 0.85 : 1;
  const blob = (p: Point, w: number, h: number, tone: Tone) => (
    <Ellipse cx={p[0]} cy={p[1]} rx={w} ry={h} fill={ref(tone)} />
  );
  function tube(a: Point, b: Point, r: number, end: number, tone: Tone, bulk = 0) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      len = Math.hypot(dx, dy),
      ang = (Math.atan2(-dx, dy) * 180) / Math.PI;
    return (
      <G transform={'translate(' + a[0] + ' ' + a[1] + ') rotate(' + ang + ')'}>
        <Path
          d={`M ${-r} 0 Q 0 ${-r * 1.65} ${r} 0 C ${r + bulk} ${len * 0.33} ${end} ${len * 0.77} ${end} ${len} Q 0 ${len + end * 1.6} ${-end} ${len} C ${-end} ${len * 0.83} ${-r - bulk} ${len * 0.47} ${-r} 0`}
          fill={ref(tone)}
          stroke="#070a13"
          strokeOpacity={0.4}
          strokeWidth={0.4}
        />
      </G>
    );
  }
  const arm = (p: Side) => (
    <G>
      {tube(p.shoulder, p.elbow, 6.9 * size, 4.4 * size, 'skin', 2.6)}
      {tube(p.elbow, p.hand, 4.6 * size, 2.8 * size, 'skin', 2.2)}
      {tube(p.shoulder, blend(p.shoulder, p.elbow, 0.3), 7.6 * size, 6.8 * size, 'red', 0.6)}
      {blob(p.hand, 4.3, 5.3, 'skin')}
      {scene.dumbbell && (
        <G>
          {blob(p.hand, 9, 9, 'suit')}
          {blob(p.hand, 6.8, 6.8, 'metal')}
          {blob(p.hand, 3, 3, 'suit')}
        </G>
      )}
    </G>
  );
  const leg = (p: Side) => (
    <G>
      {tube(p.hip, p.knee, 10.8, 6.2, 'suit', 3)}
      {tube(p.knee, p.ankle, 6, 3.5, 'suit', 3.4)}
      {tube(blend(p.knee, p.ankle, 0.81), p.ankle, 4.2, 3.8, 'white')}
      {tube(p.ankle, p.toe, 5.5, 3.5, 'white')}
      {tube(offset(p.ankle, -2, 4), offset(p.toe, 1, 2), 1.9, 1.3, 'red')}
    </G>
  );
  const k = scene.kind;
  const neck = blend(shoulder, head, 0.7),
    waist = blend(hip, shoulder, 0.34),
    chest = blend(hip, shoulder, 0.82);
  const tilt = (Math.atan2(head[0] - shoulder[0], shoulder[1] - head[1]) * 180) / Math.PI;
  const floor = cam.y1 - 13;
  const bench =
    !scene.captured &&
    (k === 'bench' ||
      k === 'skull' ||
      k === 'benchDip' ||
      k === 'pullover' ||
      (k === 'fly' && scene.dumbbell) ||
      (scene.seated && Math.abs(hip[1] + 51) < 5));
  const weight = (p: Point) => (
    <G>
      {blob(p, 15, 15, 'suit')}
      {blob(p, 12, 12, 'metal')}
      {blob(p, 10, 10, 'suit')}
      {blob(p, 3, 3, 'white')}
    </G>
  );
  const bar = !scene.captured && scene.bar && !['bridge', 'legCurl', 'pressLeg'].includes(k);
  const barA = blend(back.hand, near.hand, -0.83),
    barB = blend(back.hand, near.hand, 1.83);
  const face = scene.captured && head[0] < shoulder[0] - 4 ? -1 : 1;
  return (
    <Svg width="100%" height="100%" viewBox={cam.box}>
      <Defs>
        {Object.entries(colors).map(([key, arr]) => (
          <LinearGradient id={id + key} key={key} x1="0%" x2="100%" y1="0%" y2="12%">
            {arr.map((c, i) => (
              <Stop key={c} offset={[0, 0.29, 0.76, 1][i]} stopColor={c} />
            ))}
          </LinearGradient>
        ))}
        <RadialGradient id={id + 'halo'} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#343944" />
          <Stop offset="1" stopColor="#0c0e12" />
        </RadialGradient>
      </Defs>
      <Ellipse
        cx={(cam.x0 + cam.x1) / 2}
        cy={(cam.y0 + cam.y1) / 2}
        ry={(cam.y1 - cam.y0) / 2}
        rx={Math.max(95, (cam.x1 - cam.x0) * 0.66)}
        fill={ref('halo')}
      />
      <Ellipse cx={(cam.x0 + cam.x1) / 2} cy={floor + 1} rx={(cam.x1 - cam.x0) * 0.49} ry={4} fill="#05060a" />
      {bench && (
        <G>
          <Rect x={hip[0] - 26} y={hip[1] + 8} width={53} height={6} rx={2} fill={ref('metal')} />
          {tube(offset(hip, -7, 14), [hip[0] - 7, floor, 0], 3, 3, 'metal')}
          {k !== 'benchDip' &&
            Math.abs(hip[0] - shoulder[0]) > 20 &&
            tube(offset(hip, -1, 10), offset(shoulder, -23, 12), 4, 4, 'suit')}
        </G>
      )}
      {k === 'bridge' && !scene.captured && shoulder[1] < -30 && (
        <Rect
          x={shoulder[0] - 23}
          y={shoulder[1] + 10}
          width={35}
          height={Math.max(2, floor - shoulder[1] - 10)}
          fill={ref('suit')}
        />
      )}
      {!scene.captured &&
        k === 'dip' &&
        [near, back].map((p, i) => (
          <G key={i}>
            <Line x1={p.hand[0] + 14} y1={p.hand[1]} x2={p.hand[0] + 14} y2={floor} stroke="#5c6474" strokeWidth={4} />
            {tube(offset(p.hand, -12, 2), offset(p.hand, 20, 2), 2, 2, 'metal')}
          </G>
        ))}
      {bar && weight(barA)}
      {leg(back)}
      {arm(back)}
      {tube(shoulder, neck, 6 * size, 5 * size, 'skin')}
      {tube(hip, waist, female ? 13 : 14, female ? 10 : 13, 'suit', 1)}
      {leg(near)}
      {tube(waist, chest, female ? 10.8 : 13.4, female ? 14 : 17, 'red', 0.6)}
      {tube(back.shoulder, near.shoulder, 8 * size, 8 * size, 'red')}
      {tube(chest, shoulder, female ? 14 : 17, 10 * size, 'red')}
      {tube(blend(hip, shoulder, 0.28), blend(hip, shoulder, 0.33), female ? 11 : 14, female ? 11 : 14, 'suit')}
      <G transform={`translate(${head[0]} ${head[1]}) rotate(${tilt}) scale(${face * size} ${size})`}>
        {female && (
          <G>
            <Circle cx={-10} cy={-6} r={6} fill={ref('hair')} />
            <Path d="M-10 -9 Q-24 -5 -17 12 L-16 22 Q-8 11 -12 3 L-8 -5Z" fill={ref('hair')} />
          </G>
        )}
        <Path d="M-9 0Q-11 -13 1 -12Q10 -12 9 -2L11 2L9 3L7 10Q5 13 -2 10L-8 5Z" fill={ref('skin')} />
        <Path d="M-7 6Q-16 -11 -3 -13Q7 -16 10 -9Q9 -6 2 -7L-2 -2L-4 5Z" fill={ref('hair')} />
        <Ellipse cx={-1.5} cy={1} rx={2} ry={3} fill="#bf7a62" />
        <Path d="M4 -2L8 -2 M6 5L8 5" stroke="#653d38" strokeWidth={1.2} />
      </G>
      {k === 'dip' && scene.weighted && (
        <G>
          <Path d={`M${hip[0] - 7} ${hip[1]} l14 31 7 -30`} fill="none" stroke="#c4cbd6" strokeWidth={1.5} />
          {weight(offset(hip, 7, 33))}
        </G>
      )}
      {arm(near)}
      {bar && (
        <G>
          {tube(barA, barB, 1.6, 1.6, 'metal')}
          {weight(barB)}
        </G>
      )}
    </Svg>
  );
}
export function FormModel({ ex, height }: { ex: Exercise; height: number }) {
  const female = useTraining().atlasModel === 'female';
  const scene = useMemo(() => motion(ex), [ex]);
  const cam = useMemo(() => camera(scene, female), [scene, female]);
  const [paused, pause] = useState(false),
    [slow, speed] = useState(false),
    [phase, set] = useState(0);
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => set((n) => (n + (slow ? 1 : 2)) % 144), 50);
    return () => clearInterval(timer);
  }, [slow, paused]);
  return (
    <View style={{ backgroundColor: '#0c0e12' }}>
      <View style={{ height }} accessibilityLabel={(female ? 'Kadın' : 'Erkek') + ' modeli · ' + ex.name}>
        <Figure scene={scene} cam={cam} t={(1 - Math.cos((phase * Math.PI) / 72)) / 2} female={female} />
        <View style={{ position: 'absolute', top: 12, left: 14 }}>
          <Text style={[U.note, { color: C.white }]}>{female ? 'KADIN' : 'ERKEK'}</Text>
          <Text style={U.small}>{scene.hold ? 'Sabit duruş' : scene.captured ? 'Poz animasyonu' : 'Temel form'}</Text>
        </View>
      </View>
      <View style={{ height: 2, backgroundColor: C.top }}>
        <View style={{ height: 2, width: `${(phase / 144) * 100}%`, backgroundColor: C.red }} />
      </View>
      <View style={[U.row, { height: 46, paddingHorizontal: 10, backgroundColor: C.top }]}>
        <Action
          name={paused ? 'play' : 'pause'}
          label={paused ? 'Modeli oynat' : 'Modeli duraklat'}
          onPress={() => pause(!paused)}
        />
        <Action name="refresh" label="Modeli başa al" onPress={() => set(0)} />
        <Text style={[U.small, U.fill]}>Form animasyonu</Text>
        <Button
          small
          mode={slow ? 'outline' : 'dark'}
          label={slow ? '0,5×' : '1×'}
          onPress={() => speed(!slow)}
          icon="speedometer-outline"
        />
      </View>
    </View>
  );
}
