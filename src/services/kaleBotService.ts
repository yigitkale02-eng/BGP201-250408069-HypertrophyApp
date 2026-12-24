import Constants from 'expo-constants';
import { Platform } from 'react-native';
import type { AiChatMessage, DaysPerWeek, ProgramTemplateId, UserProfile } from '../types';
import { PROGRAM_TEMPLATES } from '../data/programTemplates';
import { COUNTS, draft } from '../utils/plans';

type Answer = { reply: string; template?: ProgramTemplateId | null; days?: DaysPerWeek };
function local(text: string, p: UserProfile): Answer {
  if (/ağrı|acı|sakat/i.test(text)) return { reply: 'Ağrı hissediyorsan antrenmanı durdur ve bir sağlık uzmanına danış.' };
  if (/program|plan|taslak/i.test(text)) {
    const days = Number(text.match(/[2-6]/)?.[0] ?? p.experienceProfile.daysPerWeek) as DaysPerWeek;
    const template = /evde|dambıl/i.test(text)
      ? 'home_dumbbell'
      : /ppl|itiş/i.test(text)
        ? 'ppl_upper'
        : days >= 4
          ? 'upper_lower'
          : 'full_body';
    return {
      reply: days + ' günlük bir örnek hazırladım. Hareketleri ve setleri program düzenleyicisinde değiştirebilirsin.',
      template,
      days,
    };
  }
  if (/rir/i.test(text))
    return {
      reply:
        'RIR, set sonunda aynı teknikle kaç tekrar daha yapabileceğini düşündüğünü gösterir. Örneğin iki tekrar daha yapabilecek durumdaysan RIR alanına 2 yaz.',
    };
  if (/analiz|hacim|gelişim/i.test(text))
    return {
      reply:
        'Gelişim → Kaldırışlarım bölümünde dönemi seç. Renkler çalıştığın bölgelere göre değişir. Isınma setleri etkili set sayısına girmez.',
    };
  return {
    reply:
      'Egzersizler ekranında kas seçip bir hareketi favorilerine ekleyebilir veya programa alabilirsin. Bir taslak için “3 günlük program oluştur” yaz.',
  };
}
export async function askCoach(profile: UserProfile, prompt: string, history: AiChatMessage[], online: boolean) {
  let answer = local(prompt, profile);
  let source = 'Yerel rehber';
  const host = Constants.expoConfig?.hostUri;
  const endpoint =
    process.env.EXPO_PUBLIC_COACH_URL ||
    (__DEV__ ? (Platform.OS === 'web' ? '/__kalefit/coach' : host ? 'http://' + host + '/__kalefit/coach' : '') : '');
  if (online && endpoint) {
    const controller = new AbortController(),
      timeout = setTimeout(() => controller.abort(), 20500);
    try {
      const text =
        history
          .slice(-4)
          .map((m) => m.role + ' ' + m.text.slice(0, 540))
          .join('\n') +
        '\nuser ' +
        prompt;
      const r = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-KaleFit': '1' },
        body: JSON.stringify({ text }),
        signal: controller.signal,
      });
      if (!r.ok) throw Error('offline');
      const obj: Answer = await r.json();
      if (typeof obj.reply !== 'string' || !obj.reply.trim()) throw Error('response');
      answer = obj;
      source = 'Gemini';
    } catch {
      source = 'Gemini erişilemedi · Yerel rehber';
    } finally {
      clearTimeout(timeout);
    }
  } else if (online) source = 'Sunucu bağlı değil · Yerel rehber';
  const match = PROGRAM_TEMPLATES.find((t) => t.id === answer.template);
  const days = answer.days && COUNTS.includes(answer.days) ? answer.days : profile.experienceProfile.daysPerWeek;
  const program = match ? draft(profile, match.id, days) : null;
  return { text: answer.reply, source, program: program?.days.length ? program : null };
}
