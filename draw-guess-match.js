// Shared Arabic answer matching for the live drawing game and its computer player.
const normalize = value => String(value || "")
  .normalize("NFKC")
  .toLocaleLowerCase("ar")
  .replace(/[\\u064b-\\u065f\\u0670\\u0640]/g, "")
  .replace(/[أإآٱ]/g, "ا")
  .replace(/ؤ/g, "و")
  .replace(/ئ/g, "ي")
  .replace(/ى/g, "ي")
  .replace(/ة/g, "ه")
  .replace(/[^\\p{L}\\p{N}]/gu, "");

const aliases = {
  "هاتف": ["جوال", "موبايل", "تلفون", "تليفون", "موبايل"],
  "حاسوب": ["كمبيوتر", "حاسب", "بي سي", "pc"],
  "سيارة": ["عربية", "موتر", "مركبة"],
  "طائرة": ["طيارة"],
  "حافلة": ["باص", "اتوبيس"],
  "حقيبة": ["شنطة"],
  "ثلاجة": ["براد"],
  "ممحاة": ["استيكة"],
  "فستان": ["دراعة"],
  "حذاء": ["جزمة", "كندرة"],
  "مكيف": ["مكيف هواء", "ايركونديشن"],
  "تلفزيون": ["تلفاز"],
  "دراجة": ["سيكل", "بسكليت"],
  "كرة قدم": ["كورة قدم", "كورة"],
  "كرة سلة": ["كورة سلة"],
  "سمكة": ["سمك"],
  "تفاحة": ["تفاح"],
  "برتقال": ["برتقالة"],
  "موز": ["موزة"],
  "فراولة": ["فراوله"],
  "بطيخ": ["حبحب", "جح"],
  "طماطم": ["بندورة"],
  "بطاطس": ["بطاطا"],
  "خيار": ["قثاء"],
  "قهوة": ["بن"],
  "شاي": ["تشاي"],
  "كلب": ["جرو"],
  "قطة": ["بسه", "هره"],
  "أسد": ["ليث"],
  "جمل": ["بعير", "ناقة"],
  "خروف": ["كبش", "نعجة"],
  "بيت": ["منزل", "دار"],
  "مسجد": ["جامع"],
  "مظلة": ["شمسية", "شمسية مطر"],
  "هاتف": ["جوال", "موبايل", "تلفون", "تليفون"],
  "مصباح": ["لمبة", "ابجورة"],
  "مصباح يدوي": ["كشاف"],
  "ملعقة": ["معلقة"],
  "شوكة": ["شوكه"],
  "طاولة": ["منضدة"],
  "أريكة": ["كنبة", "صوفا"],
  "وسادة": ["مخدة"],
  "حذاء رياضي": ["كوتشي", "سنيكرز"],
  "مئذنة": ["منارة مسجد"],
  "إشارة مرور": ["اشارة"],
  "هليكوبتر": ["مروحية"],
  "آلة حاسبة": ["حاسبة"],
  "مكبر صوت": ["سبيكر"],
  "سماعة": ["هيدفون", "سماعات"],
  "نظارة": ["نظارات"],
  "خريطة": ["خارطة"],
  "مقص": ["مقص"],
  "مسبحة": ["سبحة"],
  "شماغ": ["غترة"]
};

function forms(value) {
  const base = normalize(value);
  if (!base) return new Set();
  const out = new Set([base]);
  // Ignore the Arabic definite article.
  if (base.startsWith("ال") && base.length > 3) out.add(base.slice(2));
  // Common Arabic feminine and plural endings: تفاحة/تفاح، سيارة/سيارات،
  // ساعة/ساعات، كتاب/كتب (the latter remains a dictionary alias when needed).
  for (const form of [...out]) {
    if (form.length > 3 && form.endsWith("ه")) out.add(form.slice(0, -1));
    if (form.length > 4 && form.endsWith("ات")) out.add(form.slice(0, -2));
    if (form.length > 4 && /(ون|ين)$/.test(form)) out.add(form.slice(0, -2));
    if (form.length > 4 && form.endsWith("ان")) out.add(form.slice(0, -2));
  }
  return out;
}

function expand(value) {
  const n = normalize(value);
  const related = [n];
  for (const [answer, words] of Object.entries(aliases)) {
    const key = normalize(answer);
    if (n === key || words.some(word => normalize(word) === n)) {
      related.push(key, ...words.map(normalize));
    }
  }
  return related;
}

export function isCorrectGuess(guess, answer) {
  const answerForms = new Set(expand(answer).flatMap(value => [...forms(value)]));
  return expand(guess).some(value => [...forms(value)].some(form => answerForms.has(form)));
}
