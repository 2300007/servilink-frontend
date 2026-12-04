import { api, mockResponse } from './apiClient.js';
import { USE_MOCKS } from './config.js';
import { categories } from './mock/categories.js';
import { searchProviders } from './catalogService.js';

/*
 * 11 AI Assistant. Arabic first; it classifies the problem and suggests providers — it never books or pays.
 * The mock is a keyword matcher so the screen works without a model; the backend replaces it.
 */
const KEYWORDS = {
  plumbing: ['سباك', 'تسريب', 'تسرب', 'مياه', 'ميه', 'حوض', 'حنفية', 'سيفون', 'بالوعة', 'سخان', 'مواسير', 'ماسورة'],
  electrical: ['كهرب', 'نجف', 'فيشة', 'لمبة', 'إضاءة', 'اضاءة', 'سلك', 'قاطع', 'فاصل'],
  ac: ['تكييف', 'مكيف', 'فريون', 'تبريد'],
  carpentry: ['نجار', 'باب', 'خشب', 'دولاب', 'مطبخ خشب', 'أثاث', 'اثاث', 'رفوف'],
  painting: ['دهان', 'نقاش', 'رطوبة', 'حيطة', 'ورق حائط'],
  cleaning: ['تنظيف', 'نضافة', 'نظافة'],
  appliances: ['غسالة', 'ثلاجة', 'بوتاجاز', 'ميكروويف'],
  moving: ['نقل', 'عفش'],
};

const HELP = [
  {
    match: ['إزاي أطلب', 'ازاي اطلب', 'أطلب خدمة', 'اطلب خدمة'],
    reply: 'ابحث عن الخدمة أو اسألني عن مشكلتك، افتح ملف مقدم الخدمة المناسب واضغط «اطلب الخدمة». اكتب وصف المشكلة والموعد المفضل وابعت الطلب، وهتتابع حالته من «طلباتي».',
  },
  {
    match: ['الفرق بين الرسالة', 'الرسالة والطلب', 'رسالة ولا طلب'],
    reply: 'الرسالة للاستفسار قبل ما تقرر (السعر، الموعد، التفاصيل). الطلب هو اللي بيوصل لمقدم الخدمة رسميًا عشان يقبله أو يعتذر، وبيظهر في «طلباتي» بمراحله.',
  },
];

const WHY = {
  plumbing: 'متخصص سباكة ويغطي منطقتك، وعنده خدمة «تصليح تسريبات».',
  electrical: 'متخصص كهرباء ويغطي منطقتك، وعنده خدمة «صيانة أعطال».',
  ac: 'متخصص تكييف ويغطي منطقتك.',
  carpentry: 'متخصص نجارة وعنده خدمة «تصليح أبواب».',
  painting: 'متخصص دهانات ومعالجة رطوبة.',
  cleaning: 'متخصص تنظيف شقق.',
};

function classify(text) {
  return Object.entries(KEYWORDS).find(([, words]) => words.some((w) => text.includes(w)))?.[0] ?? null;
}

/** Returns { text, categoryId?, categoryName?, suggestions?: [provider + why], noMatch? } */
export async function askAssistant(message) {
  if (!USE_MOCKS) return api.post('/assistant/messages', { message });

  const text = message.trim();
  const help = HELP.find((h) => h.match.some((m) => text.includes(m)));
  if (help) return mockResponse({ text: help.reply }, 900);

  const categoryId = classify(text);
  if (!categoryId) {
    return mockResponse(
      { text: 'ممكن توضّح أكتر؟ قولّي نوع المشكلة (سباكة، كهرباء، نجارة…) ومكانها في البيت، وأنا أساعدك تحدد التصنيف وأقترح مقدمي خدمة.' },
      900,
    );
  }

  const category = categories.find((c) => c.id === categoryId);
  const found = await searchProviders({ categoryId, sort: 'rating' });
  const suggestions = found
    .filter((p) => p.verified)
    .slice(0, 2)
    .map((p) => ({ id: p.id, name: p.name, categoryName: p.categoryName, area: p.area, rating: p.rating, why: WHY[categoryId] ?? `متخصص ${category.name}.` }));

  if (!suggestions.length) {
    return mockResponse(
      { text: `مش لاقي مقدمي خدمة ${category.name} موثّقين في المنطقة دي حاليًا. تقدر توسّع المنطقة أو تبحث يدويًا.`, categoryId, categoryName: category.name, noMatch: true },
      500,
    );
  }

  return mockResponse(
    {
      text: `واضح إن المشكلة ${category.name}. دي اقتراحات بناءً على وصفك — راجع الملف الشخصي قبل ما تطلب:`,
      categoryId,
      categoryName: category.name,
      suggestions,
    },
    500,
  );
}
