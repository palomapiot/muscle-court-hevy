// What studies say about each sentence. Every paper was looked up in Europe PMC.
export const REFS = {
  volume: ['Iversen et al. 2021. Time-efficient strength training, a review. Sports Med', 'https://doi.org/10.1007/s40279-021-01490-1'],
  dose: ['Schoenfeld et al. 2017. Weekly sets and muscle growth, a meta-analysis. J Sports Sci', 'https://doi.org/10.1080/02640414.2016.1210197'],
  calf: ['Kinoshita et al. 2023. Standing and seated calf raises. Front Physiol', 'https://doi.org/10.3389/fphys.2023.1272106'],
  ham: ['Maeo et al. 2021. Seated and lying leg curls. Med Sci Sports Exerc', 'https://doi.org/10.1249/MSS.0000000000002523'],
  tri: ['Maeo et al. 2023. Overhead and neutral triceps extensions. Eur J Sport Sci', 'https://doi.org/10.1080/17461391.2022.2100279'],
  triBench: ['Brandão et al. 2020. Bench press, triceps press or both. J Strength Cond Res', 'https://doi.org/10.1519/JSC.0000000000003550'],
  glute: ['Plotkin et al. 2023. Hip thrust and back squat. Front Physiol', 'https://doi.org/10.3389/fphys.2023.1279170'],
  quad: ['Kubo et al. 2019. Squat depth and leg muscle size. Eur J Appl Physiol', 'https://doi.org/10.1007/s00421-019-04181-y'],
  delt: ['Campos et al. 2020. Shoulder exercises and muscle activity. J Hum Kinet', 'https://doi.org/10.2478/hukin-2020-0033'],
  back: ['Lehman et al. 2004. Pulldowns, rows and muscle activity. Dyn Med', 'https://doi.org/10.1186/1476-5918-3-4'],
  bi: ['Kobayashi et al. 2026. Incline and preacher curls. J Sports Sci', 'https://doi.org/10.1080/02640414.2026.2741751'],
  chest: ['Kikuchi and Nakazato 2017. Bench press and push-ups. J Exerc Sci Fit', 'https://doi.org/10.1016/j.jesf.2017.06.003'],
  neck: ['Conley et al. 1997. Neck size and strength need neck exercises. Eur J Appl Physiol', 'https://doi.org/10.1007/s004210050186'],
  who: ['Bull et al. 2020. World Health Organization guidelines on physical activity. Br J Sports Med', 'https://doi.org/10.1136/bjsports-2020-102955'],
  low: ['Fisher et al. 2018. Heavy and light lumbar extensions. PeerJ', 'https://doi.org/10.7717/peerj.6001'],
  trap: ['Pizzari et al. 2014. A modified shrug. Clin Biomech', 'https://doi.org/10.1016/j.clinbiomech.2013.11.011'],
  abd: ['Ebert et al. 2017. Exercises for the gluteus medius, a review. J Sport Rehabil', 'https://doi.org/10.1123/jsr.2016-0088'],
  wrist: ['Chu et al. 2018. Wrist training and strength. J Strength Cond Res', 'https://doi.org/10.1519/JSC.0000000000002019'],
  overload: ['Plotkin et al. 2022. More weight or more reps. PeerJ', 'https://doi.org/10.7717/peerj.14142'],
  rpe: ['Zourdos et al. 2016. RPE based on reps in reserve. J Strength Cond Res', 'https://doi.org/10.1519/JSC.0000000000001049'],
  warm: ['Fradkin et al. 2010. Warming up and performance, a meta-analysis. J Strength Cond Res', 'https://doi.org/10.1519/JSC.0b013e3181c643a0'],
  rest: ['Schoenfeld et al. 2016. One or three minutes of rest. J Strength Cond Res', 'https://doi.org/10.1519/JSC.0000000000001272'],
  pause: ['Halonen et al. 2024. A ten-week break from training. Scand J Med Sci Sports', 'https://doi.org/10.1111/sms.14739'],
};
// The exercise a study speaks for. Activity (EMG) studies show which muscle works, not how much it grows, so the text says which kind it is.
export const PICKS = {
  calves: { re: /standing calf/i, ref: 'calf', why: 'Standing calf raises. In 14 untrained adults, the calves grew 5.6% standing and 2.1% seated in 12 weeks.' },
  hamstrings: { re: /seated leg curl/i, ref: 'ham', why: 'Seated leg curls. In 20 adults, the hamstrings grew 14% seated and 9% lying down in 12 weeks.' },
  triceps: { re: /overhead.*extension/i, ref: 'tri', why: 'Overhead extensions. In 21 adults, the triceps grew 20% with the arm overhead and 14% with it by the side in 12 weeks.' },
  glutes: { re: /hip thrust|^squat/i, ref: 'glute', why: 'Hip thrusts or squats. The glutes grew about the same with either in 34 untrained people. Squats also grew the thighs more.' },
  quadriceps: { re: /^(full )?squat/i, ref: 'quad', why: 'Squats. Full squats grew the front of the thigh by about 5% in 10 weeks, in a small study with men.' },
  shoulders: { re: /lateral raise/i, ref: 'delt', why: 'Lateral raises. They worked the side and rear of the shoulder far more than bench press in 13 trained men. That is muscle activity, not proof of growth.' },
  upper_back: { re: /row/i, ref: 'back', why: 'Rows. Seated rows worked the middle of the back more than pulldowns. That is muscle activity, not proof of growth.' },
  lats: { re: /pulldown|row/i, ref: 'back', why: 'Pulldowns or rows. Both worked the lats well compared with the biceps. That is muscle activity, not proof of growth.' },
  biceps: { re: /(incline|preacher).*curl/i, ref: 'bi', why: 'Incline or preacher curls. In 21 untrained adults, both grew the front of the upper arm by a similar amount in 12 weeks.' },
  chest: { re: /bench press|push up/i, ref: 'chest', why: 'Bench press or push-ups. At the same light load, both grew the chest in 18 men in 8 weeks.' },
  neck: { re: /neck/i, ref: 'neck', why: 'Direct neck work. In 12 weeks, the neck only grew in the group that trained it directly. General lifting was not enough.' },
  cardio: { re: /./, ref: 'who', why: 'Any cardio you like. The World Health Organization advises adults at least 150 minutes a week of moderate effort, or 75 of hard effort.' },
  lower_back: { re: /back extension|lumbar extension|hyperextension/i, ref: 'low', why: 'Back extensions. One hard set a week made the lower back stronger in 26 people in 6 weeks, with a heavy or a light load. They used a lumbar machine.' },
  traps: { re: /shrug/i, ref: 'trap', why: 'Shrugs. They worked the upper traps more with the arms about 30° out to the side. That is muscle activity, not proof of growth.' },
  abductors: { re: /abduct/i, ref: 'abd', why: 'Hip abductions. In a review of 20 studies, they worked the side of the hip at a moderate to very high level. That is muscle activity, not proof of growth.' },
  adductors: { re: /adduct|copenhagen/i, ref: 'glute', why: 'Direct work is the simple choice here. Squats help too: in 34 untrained people, the adductors grew more with squats than with hip thrusts.' },
  forearms: { re: /wrist|forearm/i, ref: 'wrist', why: 'Wrist exercises. In one study, wrists got clearly stronger within the first four weeks.' },
};
export const backed = (m, title) => !!PICKS[m]?.re.test(title);
const TYPE = {
  monotony: [['More weight or more reps both count. In 43 trained people, either way led to similar muscle growth over 8 weeks.', 'overload']],
  perjury: [['RPE 10 means no reps left. Experienced lifters rate this well, and their ratings followed how fast the bar moved.', 'rpe']],
  warmup: [['Warming up improved performance in 79% of the measures in 32 studies. They covered many sports, not only lifting.', 'warm']],
  hostage: [['Long rests do have a case: trained men got stronger with three minutes of rest than with one. Three is still not ten.', 'rest']],
  desertion: [['A break is not a disaster. After ten weeks off, people regained their strength and size quickly.', 'pause']],
};
export const LAWS = ['volume', 'dose'];
// Notes to show under a verdict: [text, key of the paper or null].
export function science(c, guilty, names) {
  if (c.type === 'abandonment' && c.who === 'triceps' && !guilty) return [['You won, but the triceps may appeal. In one study with 43 men, bench press alone did not clearly grow the triceps. Adding a triceps exercise did.', 'triBench']];
  if (TYPE[c.type]) return TYPE[c.type]; if (!guilty) return [];
  const own = c.muscles.map((m, i) => (PICKS[m] ? [PICKS[m].why + (names[i] && !backed(m, names[i]) ? ` You chose ${names[i]}, which is fine too.` : ''), PICKS[m].ref] : ['We found no study that clearly picks one exercise for this muscle. This one trains it directly.', null]));
  if (c.who === 'cardio') return own;
  return c.muscles.length ? [...own, ['Your sentence is only a start. One review advises at least 4 sets a week for each muscle.', 'volume']] : [];
}
