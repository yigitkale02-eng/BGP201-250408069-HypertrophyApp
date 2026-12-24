import type { Exercise } from '../types';
import { movementPatternForExercise } from '../data/exerciseTechnique';
import captures from '../data/motionPoints.json';
export type Point = [number, number, number];
export type Pose = { head: Point; side: Side[] };
export type Side = { shoulder: Point; elbow: Point; hand: Point; hip: Point; knee: Point; ankle: Point; toe: Point };
export const offset = ([x, y, z]: Point, a: number, b: number, c = 0): Point => [x + a, y + b, z + c];
export const blend = (a: Point, b: Point, t: number): Point => a.map((v, i) => v + (b[i] - v) * t) as Point;
const limb = (joint: Point, angle: number, length: number, depth = 0): Point => {
  const rad = (angle * Math.PI) / 180,
    l = Math.sqrt(Math.max(0, length * length - depth * depth));
  return offset(joint, Math.sin(rad) * l, -Math.cos(rad) * l, depth);
};
export function motion(ex: Exercise) {
  const n = ex.name.toLowerCase().replace(/[-_]/g, ' ');
  const pattern = movementPatternForExercise(ex);
  const tests: [RegExp, string][] = [
    [/rack pull|\brdl\b|focused extension|45 degree hip extension|hyperextension/, 'hinge'],
    [/wrist|pronation/, 'wrist'],
    [/hollow hold/, 'legRaise'],
    [/pallof|zercher|barbell hold|rack hold|plate hold/, 'hold'],
    [/tibialis|ankle circles/, 'calf'],
    [/snatch grip.*shrug/, 'shrug'],
    [/hang power|hang clean/, 'clean'],
    [/swimming|swim /, 'swim'],
    [/burpee|devil press/, 'burpee'],
    [/cycle|bicycling|bike/, 'bike'],
    [/thruster/, 'squat'],
    [/shadow boxing/, 'box'],
    [/turkish get/, 'split'],
    [/side plank|side bridge/, 'sidePlank'],
    [/throw|external rotation|internal rotation/, 'rotate'],
    [/straight arm.*pull/, 'pullOverCable'],
    [/rear leg raise/, 'kick'],
    [/hamstring|quad stretch|straddle|smr|looking at ceiling|knee across|against wall/, 'stretch'],
    [/bench dip/, 'benchDip'],
    [/dip(s| )|dip$/, 'dip'],
    [/handstand push/, 'handstand'],
    [/pike push/, 'pike'],
    [/push ?up|press up/, 'pushup'],
    [/chin ?up|pull ?up|chins|pullups/, 'chin'],
    [/hang.*(knee|leg)|toes.to.bar/, 'hang'],
    [/leg press.*calf|calf|tip.toe/, 'calf'],
    [/ab (wheel|roll)|rollout|roll out/, 'roll'],
    [/jump.*rope|rope.*jump|skipping/, 'hop'],
    [/jum(p|ping).*jack|star jump/, 'jack'],
    [/inverted row|body row/, 'inverted'],
    [/row(ing)?,? stationary/, 'rowing'],
    [/upright row|high pull/, 'upright'],
    [/lunge|split squat|step up|step down|stepup|split jump/, 'split'],
    [/leg press/, 'pressLeg'],
    [/squat|wall sit/, 'squat'],
    [/hip thrust|bridge|butt lift|frog pump/, 'bridge'],
    [/deadlift|good morning|back extension|hyperextension|pull ?through/, 'hinge'],
    [/nordic|glute ham raise/, 'nordic'],
    [/swing/, 'swing'],
    [/clean|snatch|jerk/, 'clean'],
    [/shrug/, 'shrug'],
    [/crunch|sit ?up|curl up/, 'crunch'],
    [/plank|hollow hold/, 'plank'],
    [/mountain climber/, 'climber'],
    [/dead ?bug/, 'deadbug'],
    [/leg raise|flutter|scissor kick/, 'legRaise'],
    [/walk|run|jog|march|carry|treadmill/, 'walk'],
    [/superman|bird dog/, 'superman'],
    [/leg extension/, 'extend'],
    [/leg curl|hamstring curl/, 'legCurl'],
    [/abduct|clamshell|clam shell|fire hydrant/, 'open'],
    [/adduct/, 'close'],
    [/glute kick|hip extension|rear leg|donkey kick|kickback.*glute/, 'kick'],
    [/pullover|pull over|straight arm.*pull/, 'pullover'],
    [/face pull/, 'face'],
    [/row/, 'row'],
    [/rear delt|reverse fly|reverse pec|pull apart/, 'reverse'],
    [/fly|flies|flyes|crossover|pec deck|pecdeck/, 'fly'],
    [/lateral raise|side raise|power raise/, 'lateral'],
    [/front raise/, 'front'],
    [/skull|lying.*tricep/, 'skull'],
    [/overhead.*exten|overhead.*triceps|triceps.*overhead/, 'overExt'],
    [/kickback/, 'triKick'],
    [/push ?down|press ?down|tricep/, 'tri'],
    [/pull ?down/, 'pull'],
    [/overhead|military press|shoulder press|arnold|push press|z press|landmine press/, 'ohp'],
    [/curl/, 'curl'],
    [/press machine|machine chest press|cable press|chest press machine/, 'chest'],
    [/bench|floor press|incline.*press|dumbbell press/, 'bench'],
    [/twist|rotation|rotational|chop|pallof/, 'rotate'],
    [/stretch|mobility/, 'stretch'],
  ];
  const match = tests.find(([r]) => r.test(n));
  const base: Record<string, string> = {
    horizontalPress: 'bench',
    inclinePress: 'bench',
    overheadPress: 'ohp',
    fly: 'fly',
    row: 'row',
    verticalPull: 'pull',
    lateralRaise: 'lateral',
    frontRaise: 'front',
    rearDeltFly: 'reverse',
    bicepsCurl: 'curl',
    tricepsExtension: 'tri',
    squat: 'squat',
    legPress: 'pressLeg',
    legExtension: 'extend',
    legCurl: 'legCurl',
    nordicCurl: 'nordic',
    hipHinge: 'hinge',
    hipThrust: 'bridge',
    gluteKickback: 'kick',
    hipAbduction: 'open',
    hipAdduction: 'close',
    calfRaise: 'calf',
    ankleDorsiflexion: 'calf',
    trunkFlexion: 'crunch',
    hangingLegRaise: 'hang',
    trunkBrace: 'plank',
    trunkRotation: 'rotate',
  };
  const kind = match?.[1] ?? base[pattern] ?? 'plank';
  const captured = (captures as Record<string, number[][]>)[ex.id];
  const seated = /seated|sitting|machine/.test(n) || ['chest', 'extend', 'pull', 'open', 'close'].includes(kind);
  const incline = /incline/.test(n);
  const bar = ex.equipment.includes('barbell') || ex.equipment.includes('smith');
  const dumbbell = ex.equipment.includes('dumbbell');
  const single = /single arm|one arm|alternat/.test(n);
  const wide = [
    'lateral',
    'fly',
    'jack',
    'open',
    'close',
    'reverse',
    'pull',
    'chin',
    'ohp',
    'rotate',
    'face',
    'upright',
  ].includes(kind);
  function frame(t: number, female: boolean): Pose {
    if (captured) {
      const v = t * (captured.length - 1),
        i = Math.min(Math.floor(v), captured.length - 2);
      const p = (k: number) =>
        blend(captured[i].slice(k * 3, k * 3 + 3) as Point, captured[i + 1].slice(k * 3, k * 3 + 3) as Point, v - i);
      return {
        head: p(0),
        side: [1, 8].map((k) => ({
          shoulder: p(k),
          elbow: p(k + 1),
          hand: p(k + 2),
          hip: p(k + 3),
          knee: p(k + 4),
          ankle: p(k + 5),
          toe: p(k + 6),
        })),
      };
    }
    let head: Point = [0, 0, 0];
    if (/plank|hold/.test(n) && !/rotation/.test(n)) t = 0.15;
    const side = [-1, 1].map((s) => {
      const a = single && s < 0 ? (/alternat/.test(n) ? 1 - t : 0) : t;
      const width = s * (female ? 16 : 20),
        z = s * (female ? 11 : 9);
      let hip: Point = [0, 91, z],
        knee: Point = [4, 49, z],
        ankle: Point = [0, 7, z],
        lean = 0,
        up = 0;
      if (
        (seated && ['ohp', 'chest', 'pull', 'row', 'curl', 'lateral', 'fly', 'reverse'].includes(kind)) ||
        ['extend', 'open', 'close'].includes(kind) ||
        (kind === 'legCurl' && seated)
      ) {
        hip = [0, 51, z];
        knee = [42, 49, z];
        ankle = [44, 7, z];
      }
      if (kind === 'squat' || kind === 'split' || kind === 'clean' || kind === 'swing' || kind === 'hinge') {
        const bent = kind === 'hinge' || kind === 'swing',
          split = kind === 'split',
          q = kind === 'clean' ? 1 - t : t;
        lean = (bent ? 67 : split ? 10 : 32) * q;
        hip = [-(bent ? 21 : split ? 2 : 25) * q, 91 - (bent ? 14 : split ? 39 : 40) * q, z];
        ankle = [split ? 41 * s : 0, split && s < 0 ? 11 : 7, s * (/sumo/.test(n) ? 31 : 16)];
        const dx = ankle[0] - hip[0],
          dy = ankle[1] - hip[1],
          d = Math.hypot(dx, dy),
          h = Math.sqrt(Math.max(0, 43 * 43 - (d * d) / 4));
        knee = offset(blend(hip, ankle, 0.5), (-dy * h) / d, (dx * h) / d);
      }
      if (kind === 'dip' || kind === 'chin' || kind === 'hang') {
        up = kind === 'dip' ? -28 * t : kind === 'chin' ? 41 * t : 0;
        lean = kind === 'dip' ? 10 + 13 * t : -5;
        hip = offset(hip, 0, up);
        knee = limb(hip, kind === 'hang' ? 90 * t : 0, 43);
        ankle = limb(knee, kind === 'hang' && !/knee/.test(n) ? 90 * t : -57, 42);
      }
      if (kind === 'benchDip') {
        hip = [0, 57 - 24 * t, z];
        knee = [42, 52 - 18 * t, z];
        ankle = [60, 7, z];
        lean = -9;
      }
      if (kind === 'bench' || kind === 'skull' || kind === 'pullover' || (kind === 'fly' && dumbbell)) {
        hip = [0, 54, z];
        lean = incline ? -54 : /decline/.test(n) ? -101 : -89;
        knee = [40, 48, z];
        ankle = [47, 7, z];
      }
      if (kind === 'bridge') {
        const h = /thrust/.test(n) ? 42 : 14;
        hip = [0, 14 + (54 - 14) * t, z];
        knee = [37, 49, z];
        ankle = [49, 7, z];
        lean = -90 + Math.asin((h - hip[1]) / 56) * 57.2958;
      }
      if (kind === 'calf' || kind === 'hop' || kind === 'jack') {
        up = (kind === 'calf' ? 9 : 16) * t;
        hip = offset(hip, 0, up);
        knee = offset(knee, 0, up, kind === 'jack' ? s * 13 * t : 0);
        ankle = offset(ankle, 0, up, kind === 'jack' ? s * 27 * t : 0);
      }
      if (kind === 'pressLeg') {
        hip = [0, 24, z];
        lean = -42;
        knee = [30 * t, 67 - 11 * t, z];
        ankle = [32 + 30 * t, 43 + 28 * t, z];
      }
      if (kind === 'extend' || (kind === 'legCurl' && seated))
        ankle = limb(knee, kind === 'extend' ? 85 * a : 85 - 90 * t, 42);
      if (kind === 'legCurl' && !seated) {
        hip = [0, 48, z];
        lean = 90;
        knee = [-42, 48, z];
        ankle = limb(knee, -90 - 100 * a, 42);
      }
      if (kind === 'nordic') {
        hip = [0, 53, z];
        knee = [0, 10, z];
        ankle = [-42, 9, z];
        lean = 60 * t;
        hip = limb(knee, 180 - lean, 43);
      }
      if (kind === 'open' || kind === 'close') {
        const q = kind === 'open' ? t : 1 - t;
        knee = [42 - 18 * q, 49, z + s * 32 * q];
        ankle = offset(knee, 3, -42);
      }
      if (kind === 'kick') {
        lean = 26;
        if (s === 1) {
          knee = limb(hip, -51 * t, 43);
          ankle = limb(knee, -74 * t, 42);
        }
      }
      if (kind === 'walk') {
        const q = (2 * t - 1) * s;
        knee = limb(hip, 12 + 28 * q, 42);
        ankle = limb(knee, -7 + 27 * q, 42);
      }
      if (['pushup', 'plank', 'climber', 'pike', 'inverted', 'superman'].includes(kind)) {
        const push = kind === 'pushup',
          h = push ? 35 - 20 * t : kind === 'pike' ? 77 : kind === 'inverted' ? 25 + 19 * t : kind === 'superman' ? 12 : 28;
        hip = [0, h, z];
        lean =
          kind === 'pike'
            ? 112 + 35 * t
            : kind === 'inverted'
              ? 65 + 12 * t
              : kind === 'superman'
                ? 90 - 18 * t
                : 90 - Math.asin((h - 7) / 85) * 57.2958;
        knee = limb(hip, -lean, 42);
        ankle = limb(knee, -lean, 42);
        if (kind === 'climber' && s === 1) {
          knee = limb(hip, -78 + 145 * t, 42);
          ankle = limb(knee, -78, 42);
        }
      }
      if (kind === 'handstand') {
        hip = [0, 118 - 31 * t, z];
        lean = 180;
        knee = offset(hip, 0, 42);
        ankle = offset(knee, 0, 42);
      }
      if (kind === 'roll') {
        knee = [0, 10, z];
        ankle = [-42, 7, z];
        hip = limb(knee, 180 - 60 * t, 43);
        lean = 24 + 57 * t;
      }
      if (['crunch', 'legRaise', 'deadbug'].includes(kind)) {
        hip = [0, 11, z];
        lean = -89 + (kind === 'crunch' ? (/sit/.test(n) ? 65 : 26) * t : 0);
        const angle = kind === 'legRaise' ? 100 + 75 * t : kind === 'deadbug' ? 176 - 71 * (s > 0 ? t : 0) : 140;
        knee = limb(hip, angle, 43);
        ankle = limb(knee, kind === 'legRaise' ? angle : kind === 'deadbug' ? 90 : 35, 42);
      }
      if ((kind === 'row' && !seated) || (kind === 'reverse' && dumbbell) || kind === 'triKick') lean = 58;
      if (kind === 'rowing') {
        hip = [0, 21, z];
        knee = [30 + 10 * t, 50 - 29 * t, z];
        ankle = [48 + 35 * t, 13, z];
        lean = 21 - 35 * t;
      }
      if (kind === 'wrist' || kind === 'bike') {
        hip = [0, 55, z];
        knee = [42, 49, z];
        ankle = [44, 7, z];
        lean = 24;
      }
      if (kind === 'bike') {
        const r = (s === 1 ? t : t + 1) * Math.PI;
        ankle = [26 + 19 * Math.sin(r), 24 + 18 * Math.cos(r), z];
        knee = [43, 51 + 16 * Math.cos(r), z];
      }
      if (kind === 'swim') {
        lean = 90;
        hip = [0, 30, z];
        knee = limb(hip, -89 + s * (t - 0.5) * 20, 43);
        ankle = limb(knee, -87 + s * (t - 0.5) * 22, 42);
      }
      if (kind === 'sidePlank') {
        lean = 76;
        hip = [0, 27, 0];
        knee = [-41, 17, 0];
        ankle = [-83, 7, 0];
      }
      if (kind === 'burpee') {
        hip = [0, 34 + 57 * t, z];
        knee = [-39 + 43 * t, 23 + 26 * t, z];
        ankle = [-80 + 80 * t, 7, z];
        lean = 72 * (1 - t);
      }
      if (kind === 'hinge' && s < 0 && /single leg|one leg/.test(n)) {
        knee = limb(hip, -lean, 42);
        ankle = limb(knee, -lean, 42);
      }
      if (kind === 'bridge' && s < 0 && /single leg/.test(n)) {
        knee = limb(hip, 130, 42);
        ankle = limb(knee, 123, 42);
      }
      const shoulder = limb([hip[0], hip[1], width], 180 - lean, 56);
      if (kind === 'shrug') shoulder[1] += 7 * t;
      if (kind === 'rotate') shoulder[0] += s * 14 * (t * 2 - 1);
      head = limb([shoulder[0], shoulder[1], 0], 177 - lean, 21);
      let elbow = limb(shoulder, -5, 32, s * 3),
        hand = limb(elbow, 12, 31);
      const arm = (u: number, v: number) => {
        elbow = limb(shoulder, u, 32);
        hand = limb(elbow, v, 31);
      };
      switch (kind) {
        case 'pullOverCable':
          arm(115 - 108 * t, 108 - 99 * t);
          break;
        case 'swim':
          arm(100 + 174 * (s === 1 ? t : 1 - t), 90 + 169 * (s === 1 ? t : 1 - t));
          break;
        case 'wrist':
          arm(5, 72);
          hand = offset(hand, 0, 9 * (t - 0.5));
          break;
        case 'hold':
          arm(/pallof/.test(n) ? 37 + 51 * t : 0, /pallof/.test(n) ? 139 - 49 * t : 7);
          break;
        case 'sidePlank':
          if (s === 1) arm(170 - (/rotation/.test(n) ? 90 * t : 0), 179);
          else {
            elbow = [54, 6, 0];
            hand = [85, 6, 0];
          }
          break;
        case 'burpee':
          arm(168 * t, 169 * t);
          break;
        case 'box': {
          const q = s === 1 ? t : 1 - t;
          arm(22 + 65 * q, 168 - 80 * q);
          break;
        }
        case 'bike':
          arm(44, 60);
          break;
        case 'bench':
        case 'ohp':
        case 'chest':
        case 'pull':
        case 'chin':
        case 'handstand': {
          const q = kind === 'pull' || kind === 'chin' ? 1 - a : a;
          const ang = kind === 'chest' ? 90 : kind === 'handstand' ? 0 : 180;
          const b = kind === 'handstand' ? 1 - q : q;
          const dz = (1 - b) * 23 + 7;
          elbow = limb(shoulder, ang + (kind === 'bench' ? -105 : 93) * (1 - b), 32, s * dz);
          hand = limb(elbow, ang, 31, s * (8 - dz));
          break;
        }
        case 'dip':
        case 'benchDip': {
          hand = kind === 'dip' ? [9, 88, s * 25] : [-16, 57, s * 24];
          const c = blend(shoulder, hand, 0.5),
            x = hand[0] - shoulder[0],
            y = hand[1] - shoulder[1],
            d = Math.hypot(x, y);
          const h = Math.sqrt(Math.max(0, 32 * 32 - d * d * 0.25));
          elbow = offset(c, (y * h) / d, (-x * h) / d);
          break;
        }
        case 'pushup':
        case 'climber':
        case 'pike':
        case 'plank':
        case 'inverted': {
          const rest = kind === 'plank';
          hand = [kind === 'inverted' ? 54 : rest ? 80 : 59, kind === 'inverted' ? 100 : 5, s * 25];
          if (rest) elbow = [53, 5, width];
          else {
            const c = blend(shoulder, hand, 0.5),
              dx = hand[0] - shoulder[0],
              dy = hand[1] - shoulder[1],
              d = Math.hypot(dx, dy),
              h = Math.sqrt(Math.max(0, 32 * 32 - d * d * 0.25));
            elbow = offset(c, (-Math.abs(dy) * h) / d, (Math.sign(dy) * dx * h) / d);
          }
          break;
        }
        case 'curl':
          arm(5 + 8 * a, 8 + 139 * a);
          break;
        case 'tri':
          arm(0, 100 - 99 * a);
          break;
        case 'overExt':
          arm(169, -48 - 128 * a);
          break;
        case 'skull':
          arm(-165, -67 - 106 * a);
          break;
        case 'triKick':
          arm(-77, 12 - 89 * a);
          break;
        case 'front':
          arm(85 * a, 9 + 85 * a);
          break;
        case 'pullover':
          arm(-92 - 85 * a, -75 - 92 * a);
          break;
        case 'face':
        case 'row':
        case 'rowing': {
          const r = kind === 'face' ? 90 : 90 - lean;
          arm(r - 110 * a, r - 17 * a);
          if (kind === 'face') {
            elbow = offset(shoulder, 31 - 36 * a, 0, s * 29 * a);
            hand = offset(elbow, 31, 6 * a, -s * 20 * a);
          }
          break;
        }
        case 'fly':
        case 'reverse':
        case 'lateral':
        case 'jack': {
          const q = kind === 'fly' ? 1 - a : a;
          const theta = q * (kind === 'jack' ? 2.86 : 1.48),
            out = Math.sin(theta) * s,
            dir = kind === 'lateral' || kind === 'jack' ? 0 : ((90 - lean) * Math.PI) / 180;
          elbow = offset(shoulder, 32 * Math.sin(dir) * Math.cos(theta), -32 * Math.cos(dir) * Math.cos(theta), 31 * out);
          hand = offset(
            elbow,
            30 * Math.sin(dir) * Math.cos(theta) + 4,
            -30 * Math.cos(dir) * Math.cos(theta),
            30 * out - s * 7,
          );
          break;
        }
        case 'upright':
          elbow = limb(shoulder, 0, 32, s * 30 * t);
          hand = offset(shoulder, 12, -60 + 49 * t);
          break;
        case 'hinge':
          arm(-4, 1);
          break;
        case 'swing':
          arm((1 - t) * 89 - 20 * t, (1 - t) * 91 - 12 * t);
          break;
        case 'clean':
          arm(-8 + 164 * t, 8 + 166 * t);
          break;
        case 'squat':
        case 'split':
          if (bar) {
            elbow = offset(shoulder, -10, -22, 19 * s);
            hand = offset(shoulder, -9, 4, 22 * s);
          } else if (!dumbbell) arm(77, 100);
          break;
        case 'rotate':
          arm(65, 110);
          hand[2] = elbow[2] = 55 * (2 * t - 1) + s * 6;
          break;
        case 'stretch':
          arm(124 + 39 * t, 135 + 39 * t);
          break;
        case 'bridge':
          hand = offset(hip, 0, 7, 10 * s);
          elbow = offset(blend(shoulder, hand, 0.5), 0, -12);
          break;
        case 'walk':
          arm(-s * (2 * t - 1) * 35, 35 - s * (2 * t - 1) * 35);
          break;
        case 'hang':
          arm(180, 180);
          break;
        case 'roll':
          arm(30 + 36 * t, 23 + 47 * t);
          break;
        case 'superman':
          arm(90 + 14 * t, 90 + 14 * t);
          break;
        case 'crunch':
        case 'nordic':
          arm(40 - lean, 135 - lean);
          break;
        case 'deadbug':
          arm(176 + 69 * (s < 0 ? t : 0), 176 + 69 * (s < 0 ? t : 0));
          break;
        case 'legRaise':
        case 'legCurl':
          arm(lean, lean);
          break;
      }
      const toe = offset(ankle, 15, kind === 'calf' ? -5 - up : -5);
      return { shoulder, elbow, hand, hip, knee, ankle, toe };
    });
    return { head, side };
  }
  return {
    kind,
    frame,
    wide,
    bar,
    dumbbell,
    captured: !!captured,
    seated,
    incline,
    weighted: /weighted/.test(n),
    hold: !captured && /plank|hold/.test(n) && !/rotation/.test(n),
  };
}
