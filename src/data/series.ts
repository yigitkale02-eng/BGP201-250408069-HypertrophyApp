import type { Exercise, EquipmentTag, MuscleGroup, ExperienceLevel } from '../types';
import SERIES_NAMES from './seriesNames.json';
type Family = keyof typeof SERIES_NAMES;
type Pattern = [MuscleGroup[], MuscleGroup[], string];
const PATTERNS: Record<Family, Pattern> = {
  incline: [
    ['chest'],
    ['front_delts', 'triceps'],
    'Üst göğüs odaklı itiş. Omuzların öne kaçmadığı, rahat hareket aralığını koru.',
  ],
  chest: [
    ['chest'],
    ['front_delts', 'triceps'],
    'Yatay itiş. Dirsek ve bileklerini hizala, iki tarafın aynı anda hareket etmesine dikkat et.',
  ],
  fly: [['chest'], ['front_delts'], 'Kolları bir yay çizerek yaklaştır. Dirsek açısını sabit ve hafif bükülü tut.'],
  dips: [
    ['chest'],
    ['front_delts', 'triceps'],
    'Paralel bar itişi. Omuzlarını kulaklarına çekmeden gövdeni sabitle, yalnızca rahat olduğun derinliğe in.',
  ],
  ohp: [
    ['front_delts'],
    ['side_delts', 'triceps', 'chest', 'abs'],
    'Dikey itiş. Kaburgalarla leğen kemiğini hizala, belden hız almadan itişi tamamla.',
  ],
  raise: [['front_delts'], ['side_delts'], 'Öne kaldırış. Gövdeyi sallamadan kolu kontrollü kaldır ve indir.'],
  side: [
    ['side_delts'],
    ['traps', 'rear_delts', 'front_delts'],
    'Yan omuz odağı. Boynunu gevşek tut ve omuzlarını yukarı çekmeden rahat aralıkta çalış.',
  ],
  power: [
    ['quads', 'glutes'],
    ['traps', 'front_delts', 'hamstrings', 'forearms', 'abs'],
    'Çok eklemli, koordinasyon gerektiren hareket. Hareket sırasını önce bir eğitmenle ve dış yük olmadan öğren.',
  ],
  core: [['abs'], ['obliques'], 'Gövde kontrolü. Boynunu öne çekmeden karın kaslarını devrede tut, düzenli nefes al.'],
  flex: [
    ['abs'],
    ['obliques', 'quads'],
    'Kalça fleksiyonu ve karın kontrolü. Belini savurmadan bacak ve gövde açısını kontrol et.',
  ],
  oblique: [
    ['obliques'],
    ['abs'],
    'Dönüş veya dönmeye direnç. Kaburga ve kalçaların konumunu izle, belden ani dönüş yapma.',
  ],
  carry: [
    ['obliques', 'forearms'],
    ['abs', 'traps', 'lower_back', 'biceps'],
    'Yükü dengelerken gövdenin yana devrilmesine izin verme. Kavrama gevşediğinde yükü kontrollü bırak.',
  ],
  dead: [
    ['glutes', 'hamstrings'],
    ['lower_back', 'quads', 'forearms', 'traps', 'abs', 'adductors'],
    'Kalça ve dizlerin birlikte açıldığı çekiş. Yükü gövdeye yakın tut ve kontrollü şekilde başlangıca dön.',
  ],
  squat: [
    ['quads'],
    ['glutes', 'adductors', 'abs', 'lower_back'],
    'Çömelme. Ayak tabanını zeminde dengeli tut, dizlerini ayaklarınla aynı yönde hareket ettir.',
  ],
  quad: [['quads'], [], 'Diz çevresinde kontrol. Rahat bir diz açısında kas gerilimini koru.'],
  shrug: [
    ['traps'],
    ['forearms', 'side_delts'],
    'Üst sırt çekişi. Başını nötr tut ve omuzlarını öne veya geriye yuvarlama.',
  ],
  hinge: [
    ['hamstrings', 'glutes'],
    ['lower_back', 'forearms', 'abs'],
    'Kalçadan katlanma. Dizlerini hafif serbest bırak, kalçanı geriye taşı ve sırt pozisyonunu koru.',
  ],
  tri: [['triceps'], [], 'Dirsek açma. Üst kolu sabit tut, dirseklerini açarken bileği ön kolla hizala.'],
  calf: [['calves'], [], 'Topuk yükseltme. Ayak bileğini kontrollü hareket ettir, dipte yaylanma.'],
  curl: [['biceps'], ['forearms'], 'Dirsek bükme. Üst kolunu sabit tut, omuzlarını savurmadan dirseği bük ve yavaşça aç.'],
  pull: [
    ['back'],
    ['biceps', 'forearms', 'rear_delts', 'traps'],
    'Dikey çekiş. Gövdeni savurmadan dirseklerini gövdeye yaklaştır ve kontrollü geri dön.',
  ],
  row: [
    ['back', 'traps'],
    ['biceps', 'rear_delts', 'forearms'],
    'Yatay çekiş. Gövdeni sabitle ve omuzlarını yükseltmeden dirseklerini geriye çek.',
  ],
  split: [
    ['quads'],
    ['glutes', 'hamstrings', 'adductors', 'calves', 'abs'],
    'Tek taraflı bacak çalışması. Öndeki ayağı dengeli bas, dizinin ayak yönünü takip etmesine dikkat et.',
  ],
  leg: [
    ['quads'],
    ['glutes', 'adductors'],
    'Bacak itişi. Bel ve kalça desteğini koru, dizlerini sert kilitlemeden platformu kontrol et.',
  ],
  grip: [['forearms'], ['biceps'], 'Kavrama ve bilek kontrolü. Ön kolu dengede tut, bileği zorlayarak son açıya getirme.'],
  rear: [
    ['rear_delts'],
    ['traps', 'side_delts'],
    'Arka omuz ve kürek kemiği kontrolü. Boynunu serbest tut, omuzdan rahat aralıkta hareket et.',
  ],
  glute: [
    ['glutes'],
    ['hamstrings', 'abs'],
    'Kalça odaklı çalışma. Hareketi belini aşırı çukurlaştırmadan kalça ekleminden yönet.',
  ],
  extend: [
    ['lower_back'],
    ['glutes', 'hamstrings'],
    'Arka zincir kontrolü. Gövdeni kaldırırken belini geriye zorlamadan nötr hizada dur.',
  ],
  pullover: [
    ['back'],
    ['chest', 'triceps'],
    'Omuzdan çekiş. Dirsek açını sabit ve belini dengede tutarak kolları gövdeye yaklaştır.',
  ],
};
// Aynı hareketin daha önce kaydedilmiş kimliği ve fotoğrafları korunur.
const ALIASES: Record<string, string> = {
  'Smith Machine Incline Bench Press': 'smith_incline',
  'Incline Bench Press': 'incline_bb',
  'Dumbbell Incline Chest Press': 'incline_db',
  'Bench Press': 'flat_bench',
  'Chest Press Machine': 'chest_press',
  'Incline Chest Press Machine': 'machine_incline_press',
  'Banded Push Up': 'band_pushup',
  'Smith Machine Bench Press': 'smith_flat',
  'Machine Overhead Press': 'machine_shoulder',
  'Arnold Press': 'arnold_press',
  'Z Press': 'z_press',
  'Dumbbell Lateral Raise': 'lateral_raise',
  'Banded Lateral Raise': 'band_lateral_raise',
  'Barbell Romanian Deadlift': 'rdl',
  'Barbell Squat': 'back_squat',
  'Pause Back Squat': 'pause_back_squat',
  'Barbell Sumo Deadlift': 'sumo_deadlift',
  'One Leg - Leg Press': 'singleleg_press',
  'Preacher Curl Machine': 'preacher_machine',
  'Dumbbell Incline Curl': 'incline_curl',
  'Dumbbell Back Stepping Lunge': 'reverse_lunge',
  'Goblet Squat': 'goblet_squat',
  'Seated Cable Row': 'cable_row',
  'Single Arm Seated Cable Row': 'singlearm_cable_row',
  'Lat Pulldown Supinated': 'supinated_pulldown',
  'Lat Pulldown Wide Grip': 'lat_pulldown',
  'Machine Assisted Pull Up': 'assisted_pullup',
  'Reverse Fly Machine': 'reverse_pec',
  'Banded Face Pull': 'band_face_pull',
  'Banded Lat Pulldown': 'band_pulldown',
  'Cable Overhead Extension': 'cable_overhead_triceps',
  'Dumbbell Overhead Extension': 'dumbbell_overhead_extension',
  'Machine Seated Hip Abduction': 'hip_abduction',
  'Cable Hip Abduction': 'standing_cable_abduction',
  'Cable Glute Pullthrough': 'cable_pullthrough',
  'Barbell Hip Thrust': 'hip_thrust',
  'Cable Pullover': 'cable_pullover',
  Dips: 'chest_dip',
  'Reverse Curl': 'reverse_barbell_curl',
  'Cable Face Away Curl': 'bayesian_cable_curl',
  'Cable Rope Curl': 'cable_hammer_curl',
  'Ab Rollout': 'ab_wheel_rollout',
  Plank: 'plank',
  Deadbugs: 'dead_bug',
};
function tools(n: string): EquipmentTag[] {
  if (/smith/i.test(n)) return ['smith'];
  if (/barbell/i.test(n)) return ['barbell'];
  if (n === 'Curl Up') return ['bodyweight'];
  if (n === 'Bulgarian Split Squat') return ['dumbbell', 'bodyweight'];
  if (/banded kettlebell/i.test(n)) return ['kettlebell', 'band'];
  if (/band/i.test(n)) return ['band'];
  if (/machine|hack squat|leg press|leg extension|pecdeck|T Bar Row|Hip Thruster/i.test(n)) return ['machine'];

  if (
    /db |dumbbell|arnold|goblet|devil press|wrist|zottman|suitcase|arm (overhead )?carry|prone external|Y Raise|elbowing row|supported wide grip/i.test(
      n,
    )
  )
    return ['dumbbell'];
  if (/cable|lat pulldown|rope|wood chopper|pushdown|squat position pallof/i.test(n)) return ['cable'];
  if (/kettlebell|turkish get/i.test(n)) return ['kettlebell'];
  if (/ball/i.test(n)) return ['ball'];
  if (/weighted (dips|chin|pull)/i.test(n)) return ['bodyweight', 'other'];
  if (/glute kickback|^prone overhead|^leg raise/i.test(n)) return ['bodyweight'];
  if (/suspension|plate hold|^ab rollout/i.test(n)) return ['other'];
  if (
    /push up|dips|pull up|chin up|inverted|air |bodyweight|jump squat|step|jumping|ghd|leg liftover|sit|crunch|side plank|hollow|climbers|liftover|deadbugs|plank|bridge|burpee|high knees|flutter|toes to|knee raise|lying|leg raise|v-ups|nordic|^45 |split squat|^single leg|^frog|wall /i.test(
      n,
    )
  )
    return ['bodyweight'];
  return ['barbell'];
}
export function skill(n: string, e: EquipmentTag): ExperienceLevel {
  if (
    /weighted|handstand|snatch|power clean|single arm push|overhead squat|hang clean|pin squat|devil|dragon fly|toes to bar|turkish get|cheat row|muscle.up|clean and jerk/i.test(
      n,
    )
  )
    return 'advanced';
  if (
    /deadlift|split|lunge|single leg|single arm|one leg|pike|rollout|pull up|chin up|dips|towel|jump|plyo|thruster|hanging|^l-sit|^reverse nordic|box squat|pendlay|good morning|smith machine squat|kettlebell swing/i.test(
      n,
    )
  )
    return 'intermediate';
  return ['machine', 'cable', 'bodyweight', 'band', 'ball', 'roller'].includes(e) || /raise|curl|kickback|shrug/i.test(n)
    ? 'beginner'
    : 'intermediate';
}
const key = (n: string) => n.toLowerCase().replace(/[^a-z0-9]/g, '');
export function mergeSeries(db: Exercise[]) {
  const byName = new Map(db.map((e) => [key(e.name), e]));
  const keyed = new Map(db.map((e) => [e.id, e]));
  const series: Exercise[] = [];
  for (const f of Object.keys(SERIES_NAMES) as Family[]) {
    for (const name of SERIES_NAMES[f]) {
      const match = keyed.get(ALIASES[name]) ?? byName.get(key(name));
      const [main, secondary, description] = PATTERNS[f];
      const equipment = tools(name);
      const weighted = name === 'Weighted Dips',
        step = name === 'Dumbbell Back Stepping Lunge';
      const iso = /^(fly|raise|side|quad|tri|calf|curl|grip|rear|pullover)$/.test(f) || /abduction|kickback/i.test(name);
      const primaryMuscles: MuscleGroup[] =
        name === 'Bench Dips' ? ['triceps'] : /ham bridge/i.test(name) ? ['hamstrings'] : main;
      const secondaryMuscles: MuscleGroup[] =
        name === 'Bench Dips'
          ? ['chest', 'front_delts']
          : /ham bridge/i.test(name)
            ? ['glutes']
            : /abduction/i.test(name)
              ? ['abs']
              : secondary;
      const level = skill(name, equipment[0]);
      const ex: Exercise = {
        contraindicatedInjuries: [],
        safeAlternativeId: '',
        defaultRepRange: { min: iso ? 10 : 8, max: iso ? 15 : 12 },
        targetRir: { min: 2, max: 3 },
        mechanicalTensionScore: 0,
        stabilityScore: 0,
        resistanceProfile:
          /face away|incline curl|romanian|rdl|good morning|skull|overhead extension|fly|squat|lunge|dips/i.test(name)
            ? 'lengthened'
            : /thrust|bridge|kickback|pump|shrug|pushdown/i.test(name)
              ? 'shortened'
              : 'balanced',
        recommendedRange: '',
        tempo: '',
        description,
        setup: [],
        breathing: '',
        commonMistakes: [],
        variationGroup: f,
        ...match,
        id: match?.id ?? 'kf-' + key(name),
        name,
        originalName: match?.name,
        series: f,
        level,
        equipment,
        mechanics: iso ? 'isolation' : 'compound',
        primaryMuscles,
        secondaryMuscles,
        ...(weighted || step
          ? {
              defaultRepRange: { min: weighted ? 6 : 8, max: weighted ? 6 : 8 },
              targetRir: { min: weighted ? 2 : 1, max: weighted ? 2 : 1 },
            }
          : {}),
      };
      series.push(ex);
      keyed.delete(ex.id);
    }
  }
  return [...series, ...keyed.values()];
}
