import type { Exercise, MuscleGroup, ExperienceLevel } from '../types';
import { EQUIP, MUSCLE } from '../constants/labels';
import { C } from '../constants/palette';
import { stationFor } from '../data/stations';
import { skill } from '../data/series';
export const INTENSITY = [
  { color: C.red, title: 'Ana kas' },
  { color: C.coral, title: 'Çok yüksek' },
  { color: C.gold, title: 'Yüksek' },
  { color: C.green, title: 'Destek' },
  { color: C.blue, title: 'Dengeleme' },
];
export const difficulty = (e: Exercise): ExperienceLevel => e.level ?? skill(e.name, e.equipment[0]);
export const unilateral = (e: Exercise) =>
  /single |one[- ]arm|one[- ]leg|split|lunge|step up|pistol|suitcase|alternat/i.test(e.name);
export const isStatic = (e: Exercise) =>
  /\bhold\b|wall sit|l-sit|^(?:feet elevated |side |forearm |stability ball |weighted forearm )*plank$/i.test(e.name);
export function lengthType(e: Exercise) {
  if (isStatic(e)) return 'Sabit';
  if (
    /squat|leg press|lunge|romanian|good morning|skull|overhead.*extension|incline.*curl|face away|dips|chest fly|rdl/i.test(
      e.name,
    ) ||
    e.resistanceProfile === 'lengthened'
  )
    return 'Uzun';
  if (/glute bridge|hip thrust|kickback|pushdown|frog pump|shrug/i.test(e.name) || e.resistanceProfile === 'shortened')
    return 'Kısa';
  return e.source && !e.series ? 'Değişken' : 'Dengeli';
}
const LENGTH_NOTES = {
  Sabit: 'Hedef kaslar seçilen eklem açısını korumaya çalışır. Kas boyu duruşa göre değişir.',
  Uzun: 'Hareketin kasın gerildiği bölümünde yüklenme öne çıkabilir.',
  Kısa: 'Kasın kısaldığı ve sıkıştığı bölüm öne çıkabilir.',
  Dengeli: 'Gerilme ve kısalma evreleri birlikte çalışılır. Direnç yönü ve hareket açıklığı vurguyu değiştirir.',
  Değişken: 'Bu varyasyon için baskın bir kas boyu belirtilmemiş. Eklem açısı ve yükün yönü belirleyicidir.',
};

export function lengthNote(e: Exercise) {
  const main = e.primaryMuscles.map((m) => MUSCLE[m]).join(' ve ');
  if (e.name === 'Weighted Dips')
    return 'İniş sırasında göğüs kasları uzar. Üst konuma doğru göğüs ve triceps kısalır. Omuz rahatlığın hareket derinliğini belirlesin.';
  if (e.series === 'split')
    return 'İnişte öndeki bacağın kalça ve ön bacak kasları uzar. Yukarı dönüşte kısalır. Adım uzunluğu ve gövde açısı vurguyu değiştirir.';
  if (e.series === 'incline')
    return 'İnişte göğsün üst lifleri gerilir, itişte kısalır. Sehpa açısı ön omuz katkısını değiştirir.';
  if (e.series === 'hinge')
    return 'Kalçadan öne eğilirken kalça ve arka bacak kasları uzar. Dönüşte kalçanın açılmasıyla kısalır.';
  if (e.series === 'curl' && lengthType(e) === 'Uzun')
    return 'Üst kol gövdenin gerisinde ve dirsek açıkken biceps uzun konumdadır. Dirsek bükülürken kısalır.';
  if (e.series === 'tri' && /overhead/i.test(e.name))
    return 'Kol baş üzerindeyken tricepsin uzun başı daha uzun konumdadır. Dirsek açılırken kas kısalır.';
  return main + ' · ' + LENGTH_NOTES[lengthType(e)];
}
const EQUIPMENT_RULES: [RegExp, string][] = [
  [/^Single Leg Glute Focused Extension$/i, 'Sırt ekstansiyonu sehpası'],
  [/^Single Arm DB Hang Power Clean/i, 'Tek dambıl'],
  [/^Barbell Ab Rollout$/i, 'Halter ve iki eş çaplı plaka'],
  [/^Banded Lat Pulldown$/i, 'Direnç lastiği ve yüksek sabitleme noktası'],
  [/^Rope Jumping$/i, 'Atlama ipi'],
  [/^Weighted Bench Dip$/i, 'Sabit sehpa ve ağırlık plakası'],
  [/^Seated Band Hamstring Curl$/i, 'Direnç lastiği ve sehpa'],
  [/^Bulgarian Split Squat$/i, 'Sabit sehpa, isteğe bağlı dambıl'],
  [/^Weighted Dips$/i, 'Paralel bar, ağırlık kemeri ve plaka'],
  [/bench dips/i, 'Sabit sehpa'],
  [/assisted dips/i, 'Karşı ağırlıklı dips istasyonu'],
  [/dips|bar dip/i, 'Paralel bar'],
  [/band.*chin up/i, 'Barfiks barı ve direnç lastiği'],
  [/assisted.*(pull up|chin up)/i, 'Destekli barfiks istasyonu'],
  [/weighted (chin|pull)/i, 'Barfiks barı, kemer ve plaka'],
  [/towel pull/i, 'Barfiks barı ve havlu'],
  [/pull[- ]?ups?$|chin[- ]?ups?$|toes to bar|hanging/i, 'Barfiks barı'],
  [/smith/i, 'Smith makinesi'],
  [/preacher.*machine|machine.*preacher/i, 'Scott curl makinesi'],
  [/incline chest press machine/i, 'Eğimli göğüs press makinesi'],
  [/decline chest press machine/i, 'Negatif eğimli göğüs press makinesi'],
  [/chest press machine|machine bench press/i, 'Göğüs press makinesi'],
  [/leg press/i, 'Bacak press makinesi'],
  [/hack squat/i, 'Hack squat makinesi'],
  [/leg extension/i, 'Diz ekstansiyon makinesi'],
  [/leg curl/i, 'Arka bacak curl makinesi'],
  [/machine.*hip abduction|hip abduction machine/i, 'Kalça açış makinesi'],
  [/pec ?deck|reverse fly machine/i, 'Pec deck makinesi'],
  [/machine.*(overhead|shoulder) press/i, 'Omuz press makinesi'],
  [/machine lateral/i, 'Yana açış makinesi'],
  [/machine row|machine.*row/i, 'Destekli kürek makinesi'],
  [/machine pulldown/i, 'Dikey çekiş makinesi'],
  [/lat pulldown/i, 'Üst makara ve çekiş barı'],
  [/ez[- ]bar/i, 'EZ bar'],
  [/trap bar/i, 'Altıgen trap bar'],
  [/t bar row/i, 'T-bar kürek istasyonu'],
  [/suspension/i, 'Askı kayışı'],
  [/plate hold/i, 'Ağırlık plakası'],
  [/^ab rollout$/i, 'Karın tekerleği'],
  [/rope|cable face pull/i, 'Kablo istasyonu ve halat'],
  [/landmine/i, 'Landmine aparatı ve halter'],
  [/inverted/i, 'Sabit yatay bar'],
  [/banded kettlebell/i, 'Kettlebell ve direnç lastiği'],
  [/^hip thruster$/i, 'Hip thrust makinesi'],
];
export function equipmentText(e: Exercise) {
  const rule = EQUIPMENT_RULES.find(([pattern]) => pattern.test(e.name));
  if (rule) return rule[1];
  const tools = e.equipment.map((k) => EQUIP[k]);
  if (/GHD/i.test(e.name)) tools.push('GHD sehpası');
  else if (/^45 /i.test(e.name)) tools.push('45° sırt sehpası');
  else if (/box squat|step[- ]up/i.test(e.name)) tools.push('sabit kutu');
  else if (/bench|incline|chest supported|bulgarian|hip thrust|dumbbell chest fly|feet elevated/i.test(e.name))
    tools.push('sehpa');
  if (tools[0] === 'Diğer' || tools[0] === 'Makine')
    return stationFor(e.name) ?? e.name + ' · ' + (tools[0] === 'Diğer' ? 'ekipman bilgisi sınırlı' : 'özel istasyon');
  return tools.join(' ve ');
}
export function muscleColors(e: Exercise): Record<string, string> {
  const colors: Record<string, string> = {};
  const set = (tier: number, ...keys: MuscleGroup[]) =>
    keys.forEach((k) => {
      colors[k] = INTENSITY[tier].color;
    });
  set(4, ...e.secondaryMuscles);
  set(3, ...e.secondaryMuscles.filter((k) => !['forearms', 'abs', 'lower_back', 'calves'].includes(k)));
  set(2, ...e.primaryMuscles.slice(1));
  set(0, e.primaryMuscles[0]);
  if (e.series === 'dips') {
    set(1, 'front_delts');
    set(3, 'triceps');
    set(4, 'abs', 'side_delts', 'forearms');
  }
  if (e.series === 'split') {
    set(2, 'glutes');
    set(3, 'abs');
    set(4, 'calves', 'hamstrings', 'adductors');
  }
  if (e.series === 'incline' || (e.primaryMuscles.includes('chest') && /incline|low.to.high/i.test(e.name))) {
    colors['Üst göğüs'] = C.red;
    colors['Orta ve alt göğüs'] = C.gold;
  } else if (e.primaryMuscles.includes('chest')) colors['Üst göğüs'] = C.coral;
  if (e.primaryMuscles.includes('triceps')) {
    colors[/overhead|skull/i.test(e.name) ? 'Triceps • dış baş' : 'Triceps • uzun baş'] = C.gold;
  }
  colors['Kalça fleksörleri'] =
    e.series === 'flex'
      ? C.red
      : /sit.up|knee raise|leg raise|climber|high knee|flutter|v-up|deadbug/i.test(e.name)
        ? C.green
        : C.none;
  return colors;
}
// Uygulama içi göreli yük tahmini. Sinir sistemi aktivitesinin ölçümü değildir.
export function strain(e: Exercise, sets: number, rir: number) {
  const level = difficulty(e);
  const base = e.mechanics === 'isolation' ? 25 : 45;
  const heavy = /deadlift|back squat|front squat|weighted dips|clean|snatch/i.test(e.name);
  const score = Math.max(
    10,
    Math.min(
      95,
      base +
        (level === 'advanced' ? 20 : level === 'intermediate' ? 10 : 0) +
        (heavy ? 15 : 0) +
        (sets - 3) * 6 +
        (2 - rir) * 7 +
        (unilateral(e) ? 8 : 0),
    ),
  );
  if (score >= 70)
    return {
      score,
      label: 'Yüksek',
      hint: 'Bu düzen yorucu olabilir. Setler arasında toparlanmayı bekle. Hareket kontrolün azalıyorsa ara ver veya set sayısını azalt.',
    };
  if (score >= 45)
    return {
      score,
      label: 'Orta',
      hint: 'Set aralarında nefesin ve hareket kontrolün toparlanana kadar dinlen. Formun bozuluyorsa bir sonraki sete geçme.',
    };
  return {
    score,
    label: 'Düşük',
    hint: 'Yerel kas yorgunluğunu takip et. Hareketi aceleye getirme ve gerektiğinde dinlen.',
  };
}
