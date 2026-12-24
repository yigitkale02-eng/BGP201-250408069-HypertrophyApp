import type { Exercise, MuscleGroup } from '../types';
import { MUSCLE } from '../constants/labels';
export interface Zone {
  muscle: MuscleGroup;
  label?: string;
  path: string;
  femalePath: string;
  filter?: RegExp;
  first?: string;
}
const ARMS: Zone[] = [
  {
    muscle: 'forearms',
    first: 'kf-wristcurl',
    path: 'M146 357Q87 426 83 541L116 545Q122 514 153 473L176 399Z',
    femalePath: 'M178 348 Q142 386 132 442 L112 510 L141 515 Q158 471 180 448 Q196 427 203 383 L180 406 Z',
  },
  {
    muscle: 'calves',
    path: 'M213 837Q164 898 201 1095L243 1095Q232 1045 264 970Q281 914 264 841Z',
    femalePath: 'M228 821 Q197 877 207 946 Q221 1014 217 1081 L251 1081 Q252 1030 274 966 Q292 913 274 835 L247 899 Z',
  },
];
export const FRONT: Zone[] = [
  {
    muscle: 'traps',
    label: 'Üst trapez',
    path: 'M286 132L217 195L315 205Z',
    femalePath: 'M291 149 Q285 176 244 195 L314 207 Z',
    filter: /shrug|trap/i,
  },
  {
    muscle: 'side_delts',
    path: 'M155 303Q134 199 210 196L230 203L182 275Z',
    femalePath: 'M193 287 Q178 191 249 200 Q216 220 193 287Z',
  },
  {
    muscle: 'front_delts',
    path: 'M157 300Q181 218 232 202L253 204L211 269Z',
    femalePath: 'M193 287 Q211 219 249 200 L266 206 Q254 239 228 264 Z',
  },
  {
    muscle: 'chest',
    label: 'Üst göğüs',
    path: 'M212 268Q230 201 311 207Q327 210 324 239Q284 214 212 268Z',
    femalePath: 'M244 263 Q256 222 271 207 L310 213 Q323 225 323 251 L302 229 Q265 233 244 263 Z',
    filter: /incline|low.to.high|y.raise/i,
    first: 'smith_incline',
  },
  {
    muscle: 'chest',
    label: 'Orta ve alt göğüs',
    path: 'M211 267Q281 214 324 239L324 289Q317 319 244 310Q213 304 211 267Z',
    femalePath: 'M244 263 Q265 233 302 229 L323 251 Q329 313 276 309 Q237 307 244 263Z',
    filter: /^(?!.*incline)/i,
    first: 'flat_bench',
  },
  {
    muscle: 'triceps',
    path: 'M154 293L136 319L134 380L155 342Z',
    femalePath: 'M195 280 Q179 300 176 357 L188 341 L215 270 Z',
  },
  {
    muscle: 'biceps',
    path: 'M196 278Q139 312 155 398Q219 368 196 278Z',
    femalePath: 'M227 266 Q199 274 188 330 Q182 350 192 374 Q239 341 227 266Z',
  },
  {
    muscle: 'obliques',
    path: 'M223 305L265 324L287 492L230 487L244 389Z',
    femalePath: 'M247 308 L281 327 L294 465 L242 453 Q269 407 269 381 Z',
  },
  { muscle: 'abs', path: 'M265 323L325 307L325 494L285 494Z', femalePath: 'M282 328 Q298 317 325 316 L325 466 L294 465Z' },
  {
    muscle: 'quads',
    label: 'Kalça fleksörleri',
    path: 'M231 502 L284 508 Q254 545 208 586 Z',
    femalePath: 'M241 472 L262 477 L215 548Z',
    filter:
      /mountain climber|knee raise|leg raise|high knee|jackknife|flutter kick|toes to bar|liftover|l-sit|jumping lunge|reverse nordic|v-ups|ghd sit up|deadbugs/i,
    first: 'db-Mountain_Climbers',
  },
  {
    muscle: 'quads',
    first: 'leg_extension',
    path: 'M208 586 L260 536 Q254 556 289 609 Q303 670 266 733 L246 784 L221 796 Q189 690 208 586Z',
    femalePath:
      'M248 498 Q206 518 205 605 Q207 693 235 773 L252 750 L280 757 Q268 706 295 649 Q307 606 273 562 Q246 531 248 498Z',
  },
  {
    muscle: 'adductors',
    path: 'M263 560 Q303 596 319 652 Q285 813 265 801 Q241 781 274 717 Q304 660 263 560Z',
    femalePath: 'M262 539 L321 582 Q306 664 292 752 L281 787 Q258 751 277 699 Q298 623 262 539Z',
  },
  ...ARMS,
];
export const BACK: Zone[] = [
  {
    muscle: 'traps',
    label: 'Üst trapez',
    path: 'M891 111L924 114L925 265Q901 209 820 195L881 159Z',
    femalePath: 'M893 126 L917 165 L925 250 Q895 210 854 194 L883 171 Z',
    filter: /shrug|trap/i,
    first: 'kf-smithmachineshrug',
  },
  {
    muscle: 'rear_delts',
    path: 'M752 290Q742 203 810 196L865 214L811 261Z',
    femalePath: 'M795 282 Q785 193 853 199 L876 211 L836 253 Z',
  },
  {
    muscle: 'traps',
    label: 'Orta sırt',
    first: 'barbell_row',
    path: 'M852 203L924 263L924 359L888 288L803 260Z',
    femalePath: 'M883 210 L924 255 L925 338 L905 288 Q873 308 837 253 Z',
    filter: /row|reverse|pull/i,
  },
  {
    muscle: 'triceps',
    label: 'Triceps • dış baş',
    path: 'M790 267Q727 298 740 382L776 342Z',
    femalePath: 'M810 269 Q778 293 778 357 L803 330 L822 263 Z',
    filter: /press|kickback|pushdown|dips/i,
  },
  {
    muscle: 'triceps',
    label: 'Triceps • uzun baş',
    path: 'M794 265Q836 301 767 393L772 332Z',
    femalePath: 'M828 261 Q849 297 802 372 L804 327 Z',
    filter: /overhead|extension|skullcrusher/i,
    first: 'kf-singlearmcableoverheadextension',
  },
  {
    muscle: 'forearms',
    first: 'kf-wristcurl',
    path: 'M736 364Q700 403 682 534L715 543L761 461L781 357Z',
    femalePath: 'M779 348 Q752 383 739 433 L718 510 L745 515 Q760 478 784 449 Q798 433 803 389 L779 403 Z',
  },
  {
    muscle: 'back',
    path: 'M813 289L882 297L914 356L889 435L834 383Z',
    femalePath: 'M840 275 Q868 294 900 293 L920 341 L906 403 Q881 366 863 352 Z',
  },
  {
    muscle: 'lower_back',
    path: 'M916 352L928 357L927 485L841 477L847 393L887 435Z',
    femalePath: 'M919 344 L927 346 L927 461 L846 455 L871 400 L877 371 L906 412Z',
  },
  {
    muscle: 'glutes',
    first: 'kf-hipthruster',
    path: 'M830 497L926 499L926 584Q925 618 883 627Q827 632 804 691Q794 585 830 497Z',
    femalePath: 'M842 472 L926 477 L926 551 Q926 587 888 594 Q830 600 811 657 Q799 551 842 472 Z',
  },
  {
    muscle: 'hamstrings',
    path: 'M804 691 Q825 634 884 627 Q905 624 924 610 Q911 708 874 832 L816 837Z',
    femalePath: 'M811 657 Q830 600 888 594 Q910 590 925 578 Q912 694 887 809 L833 811Z',
    first: 'kf-barbellgoodmorning',
  },
  {
    muscle: 'calves',
    path: 'M816 826Q771 907 804 1100L839 1097L878 927L866 825Z',
    femalePath: 'M835 823 Q793 878 815 955 Q824 1010 820 1080 L854 1081 Q854 1020 880 955 Q901 895 879 827 L853 884Z',
    first: 'db-Smith_Machine_Calf_Raise',
  },
];
export const ZONES = [...FRONT, ...BACK];
export const zoneName = (z: Zone) => z.label ?? MUSCLE[z.muscle];
export function inZone(ex: Exercise, zone: Zone) {
  if (zone.first === ex.id) return true;
  const muscle = ex.primaryMuscles.includes(zone.muscle) || ex.secondaryMuscles.includes(zone.muscle);
  if (zone.label === 'Üst göğüs' && ex.series && ['chest', 'incline', 'fly', 'ohp', 'dips'].includes(ex.series))
    return true;
  if (
    zone.label === 'Orta ve alt göğüs' &&
    ex.series &&
    ['chest', 'incline', 'fly', 'dips', 'pullover'].includes(ex.series)
  )
    return true;
  if (zone.label === 'Triceps • uzun baş' && ex.series === 'tri') return true;
  if (zone.label === 'Kalça fleksörleri') return !!zone.filter?.test(ex.name);
  return muscle && (!zone.filter || zone.filter.test(ex.name));
}
