import type { Exercise, MovementPattern, MuscleGroup } from '../types';

const MOVEMENT_GROUPS: Record<MovementPattern, readonly string[]> = {
  horizontalPress: ['chest_press','flat_bench','db_bench','smith_flat','push_up','band_pushup','closegrip_pushup','decline_barbell_press','decline_dumbbell_press','cable_chest_press','singlearm_cable_press','dumbbell_squeeze_press','chest_dip','closegrip_bench'],
  inclinePress: ['smith_incline','incline_db','incline_bb','machine_incline_press'],
  overheadPress: ['machine_shoulder','barbell_ohp','db_shoulder_press','landmine_press','arnold_press','z_press'],
  fly: ['pec_deck','cable_fly','low_to_high_cable','high_to_low_cable','singlearm_pec_deck','incline_cable_fly','decline_cable_fly','standing_cable_crossover','low_cable_crossover'],
  row: ['chest_row','cable_row','barbell_row','singlearm_cable_row','machine_row','onearm_db_row','tbar_row','seal_row','pendlay_row','wide_seated_row','closegrip_seated_row'],
  verticalPull: ['lat_pulldown','pull_up','band_pulldown','straightarm_pulldown','neutral_grip_pulldown','supinated_pulldown','assisted_pullup','chin_up','singlearm_lat_pulldown','cable_pullover','dumbbell_pullover'],
  lateralRaise: ['lateral_raise','cable_lateral','lean_away_raise','machine_lateral_raise','leaning_dumbbell_raise','cable_y_raise','band_lateral_raise'],
  frontRaise: ['front_plate_raise'],
  rearDeltFly: ['face_pull','band_face_pull','reverse_pec','cable_rear_delt','prone_rear_delt_raise','cable_reverse_fly'],
  bicepsCurl: ['incline_curl','cable_curl','preacher_machine','barbell_curl','hammer_curl','preacher_cable_curl','spider_curl','concentration_curl','zottman_curl','reverse_barbell_curl','bayesian_cable_curl','cable_hammer_curl','crossbody_hammer_curl'],
  tricepsExtension: ['pushdown','cross_extension','overhead_rope','skullcrusher','cable_overhead_triceps','band_triceps','dumbbell_overhead_extension','singlearm_pushdown','triceps_dip','jm_press','reverse_grip_pushdown'],
  squat: ['back_squat','front_squat','hack_squat','belt_squat','goblet_squat','split_squat','reverse_lunge','stepup','pause_back_squat','smith_split_squat','walking_lunge','step_down','sissy_squat','pendulum_squat'],
  legPress: ['leg_press','singleleg_press'], legExtension: ['leg_extension','singleleg_extension'], legCurl: ['seated_curl','lying_curl','leg_curl','prone_leg_curl'], nordicCurl: ['nordic'],
  hipHinge: ['rdl','db_rdl','hip_hinge_band','conventional_deadlift','sumo_deadlift','cable_pullthrough','45deg_back_extension'], hipThrust: ['hip_thrust','glute_bridge','singleleg_hip_thrust','frog_pump'], gluteKickback: ['kickback'],
  hipAbduction: ['hip_abduction','band_lateral_walk','standing_cable_abduction'], hipAdduction: ['hip_adduction_machine','copenhagen_plank'], calfRaise: ['standing_calf','seated_calf','press_calf','donkey_calf','seated_machine_calf','singleleg_calf'], ankleDorsiflexion: ['tibialis_raise'],
  trunkFlexion: ['cable_crunch','reverse_crunch','decline_situp'], hangingLegRaise: ['hanging_leg_raise'], trunkBrace: ['dead_bug','plank','copenhagen_plank','ab_wheel_rollout','weighted_plank','side_plank'], trunkRotation: ['pallof_press','woodchop','cable_pallof_hold'],
};

const PATTERN_BY_ID = new Map(Object.entries(MOVEMENT_GROUPS).flatMap(([pattern, ids]) => ids.map((id) => [id, pattern as MovementPattern])));
export const movementPatternFor = (id: string, name = ''): MovementPattern | null => {
  const known = PATTERN_BY_ID.get(id);
  if (known) return known;
  const text = `${id} ${name}`.toLocaleLowerCase('en');
  if (/rear.?delt|face.?pull|reverse.?fly/.test(text)) return 'rearDeltFly';
  if (/overhead|shoulder.?press|military.?press|arnold.?press/.test(text)) return 'overheadPress';
  if (/incline/.test(text) && /press/.test(text)) return 'inclinePress';
  if (/fly|pec.?deck|crossover/.test(text)) return 'fly';
  if (/row/.test(text)) return 'row';
  if (/pulldown|pull.?up|chin.?up|lat.?pull/.test(text)) return 'verticalPull';
  if (/lateral.?raise|side.?raise/.test(text)) return 'lateralRaise';
  if (/front.?raise/.test(text)) return 'frontRaise';
  if (/triceps|pushdown|skull.?crusher/.test(text)) return 'tricepsExtension';
  if (/leg.?curl|hamstring.?curl|nordic/.test(text)) return /nordic/.test(text) ? 'nordicCurl' : 'legCurl';
  if (/curl/.test(text)) return 'bicepsCurl';
  if (/leg.?press/.test(text)) return 'legPress';
  if (/extension/.test(text)) return 'legExtension';
  if (/squat|lunge|step.?up/.test(text)) return 'squat';
  if (/deadlift|hinge|good.?morning|pull.?through/.test(text)) return 'hipHinge';
  if (/kick.?back/.test(text)) return 'gluteKickback';
  if (/hip.?thrust|glute.?bridge/.test(text)) return 'hipThrust';
  if (/adduction/.test(text)) return 'hipAdduction';
  if (/abduction/.test(text)) return 'hipAbduction';
  if (/calf|heel.?raise/.test(text)) return 'calfRaise';
  if (/tibialis|dorsiflex/.test(text)) return 'ankleDorsiflexion';
  if (/hanging.*leg|leg.*raise/.test(text)) return 'hangingLegRaise';
  if (/crunch|sit.?up/.test(text)) return 'trunkFlexion';
  if (/pallof|wood.?chop|rotation/.test(text)) return 'trunkRotation';
  if (/plank|dead.?bug|ab.?wheel|rollout/.test(text)) return 'trunkBrace';
  if (/press|push.?up|dip/.test(text)) return 'horizontalPress';
  if (/raise/.test(text)) return 'lateralRaise';
  return null;
};

const FALLBACK_PATTERN_BY_MUSCLE: Partial<Record<MuscleGroup, MovementPattern>> = {
  chest: 'horizontalPress', back: 'row', traps: 'row', lower_back: 'hipHinge',
  front_delts: 'overheadPress', side_delts: 'lateralRaise', rear_delts: 'rearDeltFly',
  biceps: 'bicepsCurl', triceps: 'tricepsExtension', forearms: 'bicepsCurl',
  quads: 'squat', hamstrings: 'legCurl', adductors: 'hipAdduction', glutes: 'hipThrust',
  calves: 'calfRaise', abs: 'trunkFlexion', obliques: 'trunkRotation',
};

export function movementPatternForExercise(exercise: Pick<Exercise, 'id' | 'name' | 'primaryMuscles' | 'movementPattern'>): MovementPattern {
  return exercise.movementPattern
    ?? movementPatternFor(exercise.id, exercise.name)
    ?? FALLBACK_PATTERN_BY_MUSCLE[exercise.primaryMuscles[0]]
    ?? 'trunkBrace';
}

export interface ExerciseTechnique { setup: string[]; breathing: string; mistakes: string[]; start: string; finish: string; }
const TECHNIQUE_BY_PATTERN: Record<MovementPattern, ExerciseTechnique> = {
  horizontalPress: { setup: ['Kürek kemiklerini kontrollü sabitle; ayakları yere bas ve bilekleri ön kolla hizala.', 'Ağırlığı göğüs hizasına kontrollü indir; dirsekleri gövdeye göre rahat bir açıda tut.', 'Ağırlığı gövde üzerinde dengeli bir hatta it; omuzları öne yuvarlama.'], breathing: 'İnişte nefes alıp gövdeyi sabitle; itişte nefes ver.', mistakes: ['Omuzları kulaklara çekmek veya kürekleri kontrolsüz bırakmak.', 'Ağırlığı sektirmek ya da bileği geriye kırmak.'], start: 'Ağırlık göğüs hizasında, dirsekler bükülü', finish: 'Kollar kontrollü uzamış, omuzlar sabit' },
  inclinePress: { setup: ['Sehpa eğimini hafif-orta seviyede ayarla; sırt ve ayakları sabitle.', 'Dambıl/barı üst göğüs hattına indir; bilek-dirsek hizasını koru.', 'Ağırlığı omuzları öne kaçırmadan yukarı it.'], breathing: 'İnişte nefes al; itişte nefes ver.', mistakes: ['Sehpayı gereğinden dik ayarlayıp hareketi omuz pressine çevirmek.', 'Belden aşırı köprü kurmak veya dambılları çarptırmak.'], start: 'Ağırlık üst göğüste', finish: 'Ağırlık kontrollü biçimde yukarıda' },
  overheadPress: { setup: ['Kaburgaları pelvis üzerinde tut; kalça ve karın hafif gergin olsun.', 'Ağırlığı omuz önünde başlat; ön kolu dik tut.', 'Baş ağırlığın yolundan çekilsin; ağırlık baş üstünde dengelensin.'], breathing: 'İnişte nefes al; yukarı iterken nefes ver, beli aşırı çukurlaştırma.', mistakes: ['Belden geriye aşırı yatmak.', 'Ağırlığı yüzden uzakta dolaştırmak veya dirsekleri zorla kilitlemek.'], start: 'Ağırlık omuz hizasında', finish: 'Ağırlık baş üstünde dengeli' },
  fly: { setup: ['Omuzları aşağı-geride rahatça sabitle; dirseklerde hafif ve sabit bükülme bırak.', 'Kolları göğüs hizasında kontrollü aç; omuz önünde ağrısız aralıkta kal.', 'Kolları göğüs önünde birleştir; elleri değil göğsü sıkmayı düşün.'], breathing: 'Açılırken nefes al; kolları birleştirirken nefes ver.', mistakes: ['Dirsekleri her tekrarda büküp açarak press yapmak.', 'Omuzu aşırı geriye götürmek veya ağırlıkları çarptırmak.'], start: 'Kollar göğüs önünde', finish: 'Kollar kontrollü biçimde yana açılmış' },
  row: { setup: ['Gövde açısını seçip set boyunca sabit tut; omurgayı nötr konumda koru.', 'Kürek kemiğini kontrollü öne uzat; çekişi dirseklerle başlat.', 'Dirsekleri gövdeye doğru çek; omuzu kulağa yükseltmeden bitir.'], breathing: 'Uzanırken nefes al; çekerken nefes ver.', mistakes: ['Gövdeyi savurup ağırlığı ivmeyle çekmek.', 'Omuzları yukarı çekmek veya bel pozisyonunu değiştirmek.'], start: 'Kollar uzanmış, kürekler kontrollü önde', finish: 'Dirsekler geride, gövde sabit' },
  verticalPull: { setup: ['Tutuşu dengeli seç; gövdeyi hafif sabitle ve kaburgaları aşağıda tut.', 'Dirsekleri aşağı ve yana doğru sür; barı kontrollü üst göğse yaklaştır.', 'Kolları omuz kontrolünü kaybetmeden yukarı uzat.'], breathing: 'Yukarı uzarken nefes al; aşağı çekerken nefes ver.', mistakes: ['Barı enseye çekmek veya geriye aşırı yatmak.', 'Çekişi kollarla başlatıp omuzları kulaklara sıkıştırmak.'], start: 'Kollar yukarı uzanmış', finish: 'Dirsekler aşağı çekilmiş' },
  lateralRaise: { setup: ['Gövdeyi sabitle; dirsekleri hafif büküp bu açıyı koru.', 'Kolları yana, omuz hizasına yaklaşana dek kaldır.', 'Ağırlığı aynı kontrollü yay üzerinde indir.'], breathing: 'Kaldırırken nefes ver; indirirken nefes al.', mistakes: ['Ağırlığı savurmak veya omuzları kulağa çekmek.', 'Ağrıya rağmen kolu zorla omuz üstüne kaldırmak.'], start: 'Kollar yanlarda', finish: 'Dirsekler yana, yaklaşık omuz hizasında' },
  frontRaise: { setup: ['Gövdeyi sabitle; dirsekleri yumuşak ve bilekleri nötr tut.', 'Ağırlığı öne, omuz hizasına yaklaşana kadar kaldır.', 'Gövdeyi geriye yatırmadan kontrollü biçimde indir.'], breathing: 'Kaldırırken nefes ver; indirirken nefes al.', mistakes: ['Belden geriye yaslanıp ivme almak.', 'Ağırlığı omuzların rahatsız olduğu yüksekliğe zorlamak.'], start: 'Ağırlık uyluk önünde', finish: 'Ağırlık göğüs/omuz hizasına yakın' },
  rearDeltFly: { setup: ['Gövdeyi destekle veya kalçadan menteşe yap; boynu nötr tut.', 'Kolları dirsekten hafif bük; hareketi omuz ekleminden başlat.', 'Kolları yana açıp kürekleri aşırı sıkıştırmadan geri dön.'], breathing: 'Açarken nefes ver; dönüşte nefes al.', mistakes: ['Hareketi silkerek yapmak veya gövdeyi savurmak.', 'Boynu öne uzatmak ve omuzları yukarı çekmek.'], start: 'Kollar gövde önünde', finish: 'Kollar yana açılmış' },
  bicepsCurl: { setup: ['Dirsekleri gövde yanında sabit tut; bilekleri nötr hizala.', 'Ön kolu bükerek ağırlığı kaldır; üst kolu öne savurma.', 'Dirseği kontrollü aç; alt pozisyonda yük kontrolünü koru.'], breathing: 'Kaldırırken nefes ver; indirirken nefes al.', mistakes: ['Bel ve omuzla ağırlığı savurmak.', 'Bileği kırmak veya ağırlığı düşürür gibi indirmek.'], start: 'Dirsekler açık, ağırlık aşağıda', finish: 'Dirsek bükülü, ağırlık omuz yönünde' },
  tricepsExtension: { setup: ['Üst kolu sabitle; dirsekleri rahat ve ağrısız hatta tut.', 'Dirseği bükerek ağırlığı kontrollü indir.', 'Dirseği açarak kolu uzat; eklemi sertçe kilitleme.'], breathing: 'Bükerek inerken nefes al; uzatırken nefes ver.', mistakes: ['Üst kolu sallayıp hareketi omuzdan yapmak.', 'Dirseği ağrıya rağmen zorlamak veya gövdeyi savurmak.'], start: 'Dirsek bükülü', finish: 'Dirsek kontrollü uzamış' },
  squat: { setup: ['Ayak tabanını dengeli bas; dizleri ayak parmakları yönünde takip ettir.', 'Kalça ve dizleri birlikte bükerek ağrısız, kontrol edilebilir derinliğe in.', 'Tüm ayak tabanını iterek yüksel; gövdeyi dengeli tut.'], breathing: 'İnişten önce nefes alıp gövdeyi sabitle; yükselirken nefes ver.', mistakes: ['Dizlerin kontrolsüz içe çökmesi veya topukların kalkması.', 'Denge kaybına rağmen derinliği zorlamak ya da dipte sekmek.'], start: 'Dik duruş, ayaklar dengeli', finish: 'Kalça geride, dizler bükülü kontrollü alt pozisyon' },
  legPress: { setup: ['Bel ve kalçayı pedde tut; ayakları platforma dengeli yerleştir.', 'Dizleri ayak yönünde bük; belin pedden kalktığı derinliğin ötesine inme.', 'Platformu it; dizleri sertçe kilitlemeden kontrollü dön.'], breathing: 'İnerken nefes al; iterken nefes ver.', mistakes: ['Belin yuvarlanacağı kadar derine inmek.', 'Dizleri kilitlemek veya dizlerin içe çökmesine izin vermek.'], start: 'Dizler bükülü, sırt destekli', finish: 'Bacaklar kontrollü uzamış' },
  legExtension: { setup: ['Makine eksenini diz eklemiyle hizala; ruloyu ayak bileğinin üstüne yerleştir.', 'Dizi kontrollü açıp bacağı uzat.', 'Ağırlığı düşürmeden başlangıca dön.'], breathing: 'Uzatırken nefes ver; dönüşte nefes al.', mistakes: ['Makine eksenini yanlış hizalamak.', 'Ağırlığı tekmeleyerek kaldırmak veya dönüşü bırakmak.'], start: 'Diz bükülü, rulo alt bacakta', finish: 'Diz kontrollü uzamış' },
  legCurl: { setup: ['Makine eksenini dizle hizala; kalça ve gövde pedde sabit olsun.', 'Topuğu kalçaya doğru bük; kalçayı pedden kaldırma.', 'Dizi kontrollü açarak başlangıca dön.'], breathing: 'Bükerken nefes ver; açarken nefes al.', mistakes: ['Kalçayı kaldırıp belden yardım almak.', 'Ağırlığı savurmak veya alt pozisyonda bırakmak.'], start: 'Diz kontrollü açık', finish: 'Diz bükülü, topuk kalçaya yaklaşmış' },
  nordicCurl: { setup: ['Dizleri yumuşak zemine koyup ayak bileklerini güvenli biçimde sabitle.', 'Kalça-diz-omuz hattını koruyarak gövdeyi yavaşça öne indir.', 'Kontrol kaybolmadan ellerle destek al veya hamstring gücüyle başlangıca dön.'], breathing: 'İnerken nefes al; geri yükselirken nefes ver. Kontrolü kaybedecek kadar tükenişe gitme.', mistakes: ['Kalçayı geride bırakıp belden kırılmak.', 'Kontrol edemediğin düşüşü serbest bırakmak.'], start: 'Diz üstü, gövde dik', finish: 'Vücut dizden öne doğru tek parça eğilmiş' },
  hipHinge: { setup: ['Dizleri hafif bük; kalçayı geriye gönderirken omurgayı nötr tut.', 'Ağırlığı bacaklara yakın ve kontrollü indir; hamstring gerilimini takip et.', 'Kalçayı öne getirerek yüksel; belden geriye yaslanma.'], breathing: 'İnişten önce nefes alıp gövdeyi sabitle; yükselirken nefes ver.', mistakes: ['Belin yuvarlanması veya ağırlığın vücuttan uzaklaşması.', 'Dizi gereğinden fazla büküp çömelmeye dönüşmesi.'], start: 'Dik duruş, ağırlık uyluk önünde', finish: 'Kalça geride, gövde öne menteşelenmiş' },
  hipThrust: { setup: ['Kürek kemiğinin alt kenarını sehpaya dayayıp ayakları kalça genişliğinde kur.', 'Kaburgaları aşağıda tut; kalçayı kontrollü indir.', 'Kalçayı sıkıp yüksel; tepede beli aşırı çukurlaştırma.'], breathing: 'İnerken nefes al; kalçayı yükseltirken nefes ver.', mistakes: ['Tepede beli aşırı yaylandırmak.', 'Ayakları çok yakın/uzak koyup diz hattını bozmak.'], start: 'Kalça aşağıda, sırt destekli', finish: 'Kalça uzamış, kaburgalar kontrollü' },
  gluteKickback: { setup: ['Kablo manşetini bileğe bağla; gövdeyi destek alarak sabitle.', 'Dizi hafif bükülü ve pelvis sabit tutarak bacağı kalçadan geriye sür.', 'Kalçayı çevirmeden kontrollü başlangıca dön.'], breathing: 'Bacağı geriye iterken nefes ver; dönüşte nefes al.', mistakes: ['Belden yaylanıp bacağı aşırı yükseltmek.', 'Pelvisi döndürmek veya kabloyu savurmak.'], start: 'Gövde sabit, çalışan bacak nötrde', finish: 'Bacak kalçadan kontrollü geriye uzamış' },
  hipAbduction: { setup: ['Makineyi rahat kalça açıklığına ayarla; gövdeyi sabitle.', 'Dizleri kontrollü dışa aç; kalçadan hareket et.', 'Gerilimi koruyarak başlangıca dön.'], breathing: 'Açarken nefes ver; dönerken nefes al.', mistakes: ['Gövdeyi sallayıp ivme almak.', 'Açıklığı kalça eklemini zorlayacak kadar büyütmek.'], start: 'Dizler kontrollü yakın', finish: 'Dizler rahat aralıkta dışa açık' },
  hipAdduction: { setup: ['Makine pedlerini rahat başlangıç açıklığına ayarla; sırtı destekle.', 'Bacakları kalçadan kontrollü içe yaklaştır.', 'Ağırlığı bırakmadan başlangıca dön.'], breathing: 'Bacakları kapatırken nefes ver; açarken nefes al.', mistakes: ['Bacakları sektirerek birleştirmek.', 'Kasık bölgesinde ağrı oluşturan açıklığa zorlamak.'], start: 'Bacaklar rahatça açık', finish: 'Bacaklar kontrollü biçimde yakın' },
  calfRaise: { setup: ['Ayak ucunu platforma dengeli koy; ayak bileğini rahat hareket ettir.', 'Topuğu kontrollü indirip baldırda gerilim hisset.', 'Ayak ucuyla yüksel; tepede kısa süre kontrol et.'], breathing: 'Yükselirken nefes ver; inerken nefes al.', mistakes: ['Yaylanarak kısa tekrar yapmak.', 'Ayak bileğini ağrı veren derinliğe zorlamak.'], start: 'Topuk aşağıda, kontrollü esneme', finish: 'Ayak ucunda yükselmiş' },
  ankleDorsiflexion: { setup: ['Topukları yerde tutup duvara veya desteğe yaslan.', 'Ayak parmaklarını kaval kemiğine doğru kaldır.', 'Ayakları kontrollü biçimde başlangıca indir.'], breathing: 'Kaldırırken nefes ver; indirirken al.', mistakes: ['Topukları yerden kaldırmak.', 'Gövdeyle ivme alarak kısa tekrar yapmak.'], start: 'Ayak tabanı yerde', finish: 'Ön ayak yukarı kalkmış' },
  trunkFlexion: { setup: ['Pelvisi ve gövdeyi kontrol et; boynu ellerle çekme.', 'Kaburgaları pelvise yaklaştırarak karın kaslarını kısalt.', 'Bel ve kalçayı savurmadan başlangıca dön.'], breathing: 'Kıvrılırken nefes ver; kontrollü açılırken nefes al.', mistakes: ['Boynu çekmek veya kalçadan savrulmak.', 'Belde rahatsızlık varken hareket açıklığını zorlamak.'], start: 'Gövde kontrollü uzun', finish: 'Kaburgalar pelvise yaklaşmış' },
  hangingLegRaise: { setup: ['Barı omuzları rahatsız etmeyen genişlikte kavra; gövdeyi sallanmadan as.', 'Kaburgaları aşağıda tutup pelvisi hafifçe geriye yuvarla; bacakları kontrollü kaldır.', 'Sallanmayı durdurup bacakları yavaşça başlangıca indir.'], breathing: 'Bacakları kaldırırken nefes ver; indirirken kontrollü nefes al.', mistakes: ['Salınımla bacakları savurmak.', 'Omuz ağrısına rağmen asılı pozisyonu zorlamak.'], start: 'Asılı, gövde sabit ve bacaklar aşağıda', finish: 'Pelvis kontrollü kıvrılmış, bacaklar öne kalkmış' },
  trunkBrace: { setup: ['Omurgayı nötr ve boynu rahat tut; karın ile kalçayı hafifçe sık.', 'Belin çukurlaşmasına veya dönmesine izin vermeden pozisyonu koru.', 'Nefesi tamamen tutmadan kontrollü solumayı sürdür.'], breathing: 'Karın gerginliğini koruyarak sakin, kesintisiz nefes alıp ver.', mistakes: ['Belin çökmesi veya kalçanın yukarı kaçması.', 'Nefesi uzun süre tutup tekniği kaybetmek.'], start: 'Gövde nötr, destekli pozisyon', finish: 'Gövde aynı hizada ve sabit' },
  trunkRotation: { setup: ['Pelvis ve gövdeyi kontrollü hizala; kaburgaları pelvis üzerinde tut.', 'Direnç bandı/kabloyu gövdeden uzağa kontrollü taşı.', 'Belden savurmak yerine gövdeyi kontrollü döndür veya anti-rotasyonla sabitle.'], breathing: 'Zorlayıcı bölümde nefes ver; dönüşte nefes al.', mistakes: ['Belden hızlı savrulmak veya diz/kalçayı kontrolsüz döndürmek.', 'Ağırlıkla hareket açıklığını zorlamak.'], start: 'Direnç kontrollü başlangıç yanında', finish: 'Gövde kontrollü dönmüş veya anti-rotasyonda sabit' },
};

export const techniqueFor = (id: string): ExerciseTechnique => TECHNIQUE_BY_PATTERN[movementPatternFor(id) ?? 'trunkBrace'];
export const techniqueForPattern = (pattern: MovementPattern): ExerciseTechnique => TECHNIQUE_BY_PATTERN[pattern];
export const techniqueForExercise = (exercise: Pick<Exercise, 'id'>): ExerciseTechnique => techniqueFor(exercise.id);
