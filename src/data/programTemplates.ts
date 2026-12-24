import type { ProgramTemplateId } from '../types';

export type Plan = [string, string[]];
export const PROGRAM_TEMPLATES: { id: ProgramTemplateId; title: string; description: string }[] = [
  { id: 'science', title: 'Bilimsel Hipertrofi', description: 'Düşük hacim, mekanik gerilim ve 0–2 RIR odağı.' },
  { id: 'ppl_upper', title: 'PPL + Upper', description: 'İtiş, çekiş ve bacak günlerine üst vücut desteği.' },
  { id: 'powerbuilding', title: 'Powerbuilding', description: 'Temel kuvvet hareketleriyle hipertrofi aksesuarları.' },
  { id: 'upper_lower', title: 'Upper / Lower', description: 'Haftada 3–6 güne uyarlanan üst ve alt vücut dönüşümü.' },
  { id: 'full_body', title: 'Full Body', description: 'Başlangıç ve orta seviye için tüm vücut seansları.' },
  { id: 'glute_lower', title: 'Glute & Alt Vücut', description: 'Kalça ve alt vücut öncelikli, dengeli üst vücut desteği.' },
  { id: 'home_dumbbell', title: 'Ev & Dambıl', description: 'Sınırlı ekipmanla evde uygulanabilen seçimler.' },
  { id: 'athletic_hybrid', title: 'Atletik Kuvvet + Hipertrofi', description: 'Temel kuvvet setlerini kontrollü hipertrofi aksesuarlarıyla birleştiren hibrit split.' },
];

const A: Plan = ['Full Body A', ['smith_incline', 'lat_pulldown', 'hack_squat', 'seated_curl', 'lateral_raise', 'overhead_rope']];
const B: Plan = ['Full Body B', ['chest_press', 'chest_row', 'leg_press', 'rdl', 'incline_curl', 'standing_calf']];
const C: Plan = ['Full Body C', ['incline_db', 'cable_row', 'leg_extension', 'hip_thrust', 'reverse_pec', 'cable_crunch']];
const U: Plan = ['Upper', ['smith_incline', 'chest_row', 'lat_pulldown', 'pec_deck', 'lateral_raise', 'overhead_rope', 'incline_curl']];
const L: Plan = ['Lower', ['hack_squat', 'rdl', 'leg_extension', 'seated_curl', 'standing_calf', 'cable_crunch']];
const PUSH: Plan = ['Push', ['flat_bench', 'machine_shoulder', 'incline_db', 'lateral_raise', 'pushdown', 'overhead_rope']];
const PUSH_B: Plan = ['Push B', ['decline_dumbbell_press', 'machine_incline_press', 'arnold_press', 'cable_y_raise', 'jm_press', 'cross_extension']];
const PULL: Plan = ['Pull', ['barbell_row', 'lat_pulldown', 'chest_row', 'face_pull', 'incline_curl', 'cable_curl']];
const PULL_B: Plan = ['Pull B', ['tbar_row', 'neutral_grip_pulldown', 'singlearm_cable_row', 'cable_reverse_fly', 'spider_curl', 'reverse_barbell_curl']];
const LEGS: Plan = ['Legs', ['back_squat', 'rdl', 'leg_press', 'seated_curl', 'leg_extension', 'standing_calf']];
const LEGS_B: Plan = ['Legs B', ['pendulum_squat', 'db_rdl', 'singleleg_press', 'prone_leg_curl', 'singleleg_hip_thrust', 'seated_machine_calf']];
const U_B: Plan = ['Upper B', ['incline_bb', 'onearm_db_row', 'assisted_pullup', 'low_to_high_cable', 'lean_away_raise', 'cable_overhead_triceps', 'preacher_cable_curl']];
const L_B: Plan = ['Lower B', LEGS_B[1]];
const POWER: Plan[] = [['Strength A', ['flat_bench', 'barbell_row', 'pushdown', 'incline_curl']], ['Strength B', ['back_squat', 'rdl', 'standing_calf', 'dead_bug']], ['Strength C', ['barbell_ohp', 'pull_up', 'split_squat', 'cable_fly']]];
const POWER_B: Plan[] = [['Strength A2', ['incline_bb', 'tbar_row', 'jm_press', 'preacher_cable_curl']], ['Strength B2', ['front_squat', 'conventional_deadlift', 'singleleg_calf', 'cable_pallof_hold']], ['Strength C2', ['db_shoulder_press', 'chin_up', 'walking_lunge', 'low_to_high_cable']]];
const GLUTE: Plan[] = [['Glute A', ['hip_thrust', 'reverse_lunge', 'seated_curl', 'hip_abduction']], ['Upper', ['db_bench', 'onearm_db_row', 'cable_lateral', 'cable_curl']], ['Glute B', ['glute_bridge', 'kickback', 'leg_press', 'lying_curl']]];
const GLUTE_B: Plan[] = [['Glute A2', ['singleleg_hip_thrust', 'standing_cable_abduction', 'prone_leg_curl', 'walking_lunge']], ['Upper B', ['incline_bb', 'singlearm_cable_row', 'machine_lateral_raise', 'preacher_cable_curl']], ['Glute B2', ['frog_pump', 'cable_pullthrough', 'singleleg_press', 'hip_adduction_machine']]];
const HOME: Plan[] = [['Ev A', ['push_up', 'onearm_db_row', 'goblet_squat', 'db_rdl', 'dead_bug']], ['Ev B', ['incline_db', 'band_pulldown', 'reverse_lunge', 'glute_bridge', 'hammer_curl']], ['Ev C', ['band_pushup', 'band_face_pull', 'stepup', 'band_triceps', 'plank']]];
const HOME_B: Plan[] = [['Ev A2', ['dumbbell_squeeze_press', 'onearm_db_row', 'split_squat', 'db_rdl', 'plank']], ['Ev B2', ['incline_db', 'band_pulldown', 'stepup', 'singleleg_hip_thrust', 'concentration_curl']], ['Ev C2', ['closegrip_pushup', 'band_face_pull', 'goblet_squat', 'band_triceps', 'dead_bug']]];
const HYBRID: Plan[] = [['Kuvvet Üst', ['flat_bench', 'barbell_row', 'barbell_ohp', 'pull_up', 'pushdown']], ['Kuvvet Alt', ['back_squat', 'rdl', 'leg_press', 'dead_bug']], ['Hipertrofi Üst', ['incline_db', 'chest_row', 'cable_lateral', 'preacher_machine', 'reverse_pec']], ['Hipertrofi Alt', ['hip_thrust', 'seated_curl', 'leg_extension', 'standing_calf', 'cable_crunch']]];
const HYBRID_B: Plan[] = [['Kuvvet Üst B', ['incline_bb', 'tbar_row', 'db_shoulder_press', 'chin_up', 'jm_press']], ['Kuvvet Alt B', ['front_squat', 'conventional_deadlift', 'singleleg_calf', 'cable_pallof_hold']], ['Hipertrofi Üst B', ['decline_dumbbell_press', 'singlearm_cable_row', 'machine_lateral_raise', 'spider_curl', 'cable_reverse_fly']], ['Hipertrofi Alt B', ['pendulum_squat', 'db_rdl', 'prone_leg_curl', 'singleleg_hip_thrust', 'seated_machine_calf']]];

const FULL_BODY: Plan[] = [A, B, C];
const FULL_BODY_B: Plan[] = [
  ['Full Body A2', ['incline_bb', 'onearm_db_row', 'front_squat', 'lying_curl', 'machine_lateral_raise', 'cable_overhead_triceps']],
  ['Full Body B2', ['decline_dumbbell_press', 'neutral_grip_pulldown', 'pendulum_squat', 'db_rdl', 'preacher_cable_curl', 'seated_machine_calf']],
  ['Full Body C2', ['machine_incline_press', 'tbar_row', 'singleleg_press', 'hip_thrust', 'cable_reverse_fly', 'cable_crunch']],
];

function alternate(first: Plan[], second: Plan[], days: number): Plan[] {
  return Array.from({ length: days }, (_, index) => (index < first.length ? first[index] : second[index - first.length] ?? first[index % first.length]));
}

export function plansForTemplate(id: ProgramTemplateId, days: number, beginner: boolean): Plan[] {
  if (id === 'science') {
    if (days === 2) return [A, B];
    if (days === 3 && beginner) return [A, B, C];
    if (days === 3) return [U, L, C];
    if (days === 4) return [U, L, U_B, L_B];
    if (days === 5) return [PUSH, PULL, LEGS, U_B, L_B];
    return [PUSH, PULL, LEGS, PUSH_B, PULL_B, LEGS_B];
  }
  const plans = id === 'ppl_upper' ? [PUSH, PULL, LEGS, U_B, L_B, PUSH_B]
    : id === 'powerbuilding' ? alternate(POWER, POWER_B, days)
      : id === 'upper_lower' ? [U, L, U_B, L_B, U, L]
        : id === 'full_body' ? alternate(FULL_BODY, FULL_BODY_B, days)
          : id === 'glute_lower' ? alternate(GLUTE, GLUTE_B, days)
            : id === 'home_dumbbell' ? alternate(HOME, HOME_B, days) : alternate(HYBRID, HYBRID_B, days);
  return plans.slice(0, days);
}
