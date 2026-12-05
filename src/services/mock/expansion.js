/*
 * Mock data for the expansion modules (Rewards, Roadside, Community, Admin rewards/communities).
 * Development only. Point values and level thresholds are configurable placeholders, not decisions.
 */
const NOW = new Date();
const iso = (daysAgo, hour = 10) => {
  const d = new Date(NOW);
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, 15, 0, 0);
  return d.toISOString();
};
const ahead = (days) => iso(-days);

// ---------- Rewards ----------
export const LEVELS = [
  { id: 'bronze', name: 'برونزي', min: 0, color: '#B87333', perks: ['نقاط على كل خدمة مكتملة', 'عروض الشركاء الأساسية'] },
  { id: 'silver', name: 'فضي', min: 1000, color: '#8E9AA6', perks: ['نقاط زيادة 10% على كل خدمة', 'كوبونات شهرية', 'أولوية في الدعم'] },
  { id: 'gold', name: 'ذهبي', min: 3000, color: '#D4A017', perks: ['نقاط زيادة 25% على كل خدمة', 'عروض حصرية من الشركاء', 'دعم مخصص'] },
];

export const wallet = { balance: 1250, earned: 2140, redeemed: 890, expiring: 120, expiringAt: ahead(25), lifetime: 2140 };

export const rewards = [
  { id: 'rw1', title: 'خصم 15% على السباكة', partner: 'ServiLink', points: 400, kind: 'discount', category: 'plumbing', validDays: 30, terms: ['صالح على أي طلب سباكة مكتمل', 'مرة واحدة لكل عميل', 'لا يُجمع مع خصم آخر'] },
  { id: 'rw2', title: 'كوبون 100 جنيه على أول طلب تكييف', partner: 'كول تك للتكييف', points: 650, kind: 'coupon', category: 'ac', validDays: 45, terms: ['على طلبات التركيب والصيانة', 'الحد الأدنى للطلب 300 جنيه'] },
  { id: 'rw3', title: 'غسيل عربية مجاني', partner: 'كار سبا', points: 900, kind: 'partner', category: 'cars', validDays: 60, terms: ['في فروع القاهرة والجيزة', 'بالحجز المسبق'] },
  { id: 'rw4', title: 'خصم 20% على الدهانات', partner: 'ServiLink', points: 1500, kind: 'discount', category: 'painting', validDays: 30, terms: ['حد أقصى للخصم 500 جنيه'] },
];

export const coupons = [
  { id: 'cp1', title: 'خصم 15% سباكة', code: 'SL-PLB15', expiresAt: ahead(20), status: 'active' },
  { id: 'cp2', title: 'كوبون 50 جنيه كهرباء', code: 'SL-ELC50', expiresAt: ahead(8), status: 'active' },
  { id: 'cp3', title: 'خصم 10% تنظيف', code: 'SL-CLN10', expiresAt: iso(5), status: 'expired' },
];

export const partnerOffers = [
  { id: 'po1', partner: 'كار سبا', title: 'خصم 25% على تلميع العربية', points: 700 },
  { id: 'po2', partner: 'هوم ستور', title: 'كوبون 150 جنيه على أدوات المطبخ', points: 1100 },
  { id: 'po3', partner: 'فيكس إت', title: 'فحص كهرباء مجاني للشقة', points: 500 },
];

export const pointsHistory = [
  { id: 'ph1', at: iso(1), kind: 'earn', label: 'خدمة مكتملة: تغيير خلاط', points: 150 },
  { id: 'ph2', at: iso(1), kind: 'earn', label: 'تقييم موثّق', points: 30 },
  { id: 'ph3', at: iso(6), kind: 'redeem', label: 'استبدال: خصم 15% سباكة', points: -400 },
  { id: 'ph4', at: iso(12), kind: 'earn', label: 'خدمة مكتملة: تصليح باب دولاب', points: 120 },
  { id: 'ph5', at: iso(20), kind: 'earn', label: 'أول طلب على ServiLink', points: 200 },
  { id: 'ph6', at: iso(35), kind: 'expire', label: 'نقاط منتهية الصلاحية', points: -90 },
  { id: 'ph7', at: iso(40), kind: 'redeem', label: 'استبدال: كوبون 50 جنيه كهرباء', points: -490 },
];

// ---------- Roadside ----------
export const ROADSIDE_PROBLEMS = [
  { id: 'tow', label: 'ونش', text: 'نقل العربية لأقرب مكان', icon: 'truck' },
  { id: 'battery', label: 'بطارية', text: 'شحن أو تغيير البطارية', icon: 'battery' },
  { id: 'tyre', label: 'كاوتش', text: 'تغيير أو نفخ الكاوتش', icon: 'car' },
  { id: 'fuel', label: 'بنزين', text: 'توصيل بنزين للعربية', icon: 'fuel' },
  { id: 'lockout', label: 'مفتاح', text: 'المفتاح جوه العربية', icon: 'key' },
  { id: 'other', label: 'مشكلة تانية', text: 'وصف المشكلة بنفسك', icon: 'wrench' },
];

export const roadsideProviders = [
  { id: 'rp1', name: 'ونش الدلتا', kind: 'company', rating: 4.8, reviews: 312, distanceKm: 2.4, etaMin: [15, 25], cost: [350, 450], available: true },
  { id: 'rp2', name: 'كريم للمساعدة على الطريق', kind: 'individual', rating: 4.6, reviews: 88, distanceKm: 3.9, etaMin: [20, 35], cost: [250, 350], available: true },
  { id: 'rp3', name: 'سريع لخدمات السيارات', kind: 'company', rating: 4.4, reviews: 140, distanceKm: 6.1, etaMin: [30, 45], cost: [300, 400], available: false },
];

export const roadsideRequests = [
  {
    id: 'rs1', number: 'RS-2041', customerId: 'c1', customerName: 'منى عادل', problem: 'battery', providerId: 'rp1', providerName: 'ونش الدلتا',
    location: 'طريق مصر الإسكندرية الصحراوي، قبل بوابات الرسوم بـ 2 كم', car: 'هيونداي إلنترا 2019 — فضي', status: 'on_the_way',
    createdAt: iso(0, 9), etaMin: [15, 25], cost: [350, 450], notes: 'العربية مش بتدور خالص.',
    history: [{ status: 'sent', at: iso(0, 9) }, { status: 'accepted', at: iso(0, 9) }, { status: 'on_the_way', at: iso(0, 9) }],
  },
  {
    id: 'rs2', number: 'RS-1987', customerId: 'c2', customerName: 'أحمد سمير', problem: 'tyre', providerId: 'rp2', providerName: 'كريم للمساعدة على الطريق',
    location: 'الطريق الدائري، مخرج المعادي', car: 'كيا سيراتو 2021', status: 'completed', createdAt: iso(3, 18), etaMin: [20, 35], cost: [250, 350],
    history: [{ status: 'sent', at: iso(3, 18) }, { status: 'accepted', at: iso(3, 18) }, { status: 'arrived', at: iso(3, 19) }, { status: 'completed', at: iso(3, 19) }],
  },
  {
    id: 'rs3', number: 'RS-2050', customerId: 'c3', customerName: 'سارة محمود', problem: 'tow', providerId: null, providerName: '—',
    location: 'محور 26 يوليو، أمام مول العرب', car: 'تويوتا كورولا 2016', status: 'searching', createdAt: iso(0, 11), etaMin: null, cost: null,
    history: [{ status: 'sent', at: iso(0, 11) }],
  },
];

// ---------- Community ----------
export const communities = [
  { id: 'cm1', name: 'مجتمع مدينة نصر', area: 'مدينة نصر', members: 4820, posts: 1240, joined: true, primary: true, moderators: ['منى عادل', 'فريق ServiLink'], description: 'أسئلة وترشيحات ونصايح لسكان مدينة نصر.' },
  { id: 'cm2', name: 'مجتمع مصر الجديدة', area: 'مصر الجديدة', members: 3110, posts: 860, joined: true, primary: false, moderators: ['فريق ServiLink'], description: 'كل ما يخص البيت والخدمات في مصر الجديدة.' },
  { id: 'cm3', name: 'عشاق الديكور', area: 'كل المناطق', members: 9050, posts: 3400, joined: false, primary: false, moderators: ['فريق ServiLink'], description: 'أفكار تشطيب وديكور وتجارب مع الفنيين.' },
  { id: 'cm4', name: 'مجتمع التجمع الخامس', area: 'التجمع الخامس', members: 2700, posts: 540, joined: false, primary: false, moderators: ['فريق ServiLink'], description: 'جيران التجمع: ترشيحات وأسئلة.' },
];

export const COMMUNITY_RULES = ['احترم الجيران ومقدمي الخدمة', 'الترشيح رأي شخصي، والتقييم الموثّق من طلب مكتمل', 'ممنوع الإعلانات غير المعلنة', 'ممنوع نشر أرقام أو بيانات شخصية'];

// type: question | recommendation | tip | experience | before_after | alert | sponsored
export const POST_TYPES = [
  { id: 'question', label: 'سؤال', tone: 'info' },
  { id: 'recommendation', label: 'طلب ترشيح', tone: 'info' },
  { id: 'tip', label: 'نصيحة', tone: 'success' },
  { id: 'experience', label: 'تجربة', tone: 'teal' },
  { id: 'before_after', label: 'قبل وبعد', tone: 'teal' },
  { id: 'alert', label: 'تنبيه للجيران', tone: 'progress' },
  { id: 'provider_rec', label: 'ترشيح مقدم خدمة', tone: 'teal' },
];

export const members = [
  { id: 'c1', name: 'منى عادل', area: 'مدينة نصر', joinedAt: iso(120), posts: 14, helpful: 52 },
  { id: 'm2', name: 'سارة م.', area: 'مدينة نصر', joinedAt: iso(300), posts: 31, helpful: 140 },
  { id: 'm3', name: 'هبة ي.', area: 'مدينة نصر', joinedAt: iso(90), posts: 8, helpful: 40 },
  { id: 'm4', name: 'أحمد ع.', area: 'مصر الجديدة', joinedAt: iso(200), posts: 19, helpful: 77 },
];

export const posts = [
  {
    id: 'ps1', communityId: 'cm1', authorId: 'm2', type: 'recommendation', at: iso(0, 9), likes: 12,
    body: 'محتاجة سباك شاطر في منطقة الحي السابع، حد يرشحلي حد مضمون؟ المشكلة تسريب تحت الحوض.',
    comments: [
      { id: 'cmt1', authorId: 'm3', at: iso(0, 10), body: 'جربي محمد عبد الله، جالي في نفس المشكلة وخلّصها في ساعة.', mention: 'p1', label: 'opinion' },
      { id: 'cmt2', authorId: 'c1', at: iso(0, 11), body: 'أنا طلبته من ServiLink والطلب اتقفل وقيّمته 5 نجوم.', mention: 'p1', label: 'verified' },
    ],
  },
  {
    id: 'ps2', communityId: 'cm1', authorId: 'm3', type: 'tip', at: iso(1, 13), likes: 34,
    body: 'قبل ما تغيّر خلاط المطبخ اقفل المحبس الرئيسي واتأكد إن مفيش ضغط في الماسورة، ده بيوفر عليك كتير.',
    comments: [],
  },
  {
    id: 'ps3', communityId: 'cm1', authorId: 'm4', type: 'provider_rec', at: iso(2, 18), likes: 21, mention: 'p2', label: 'opinion',
    body: 'بنصح بمصطفى حسن للكهرباء، غيّرلي اللوحة كلها في يوم واحد وكان محترم جدًا في المواعيد.',
    comments: [{ id: 'cmt3', authorId: 'm2', at: iso(2, 20), body: 'شكرًا، هكلمه الأسبوع ده.' }],
  },
  {
    id: 'ps4', communityId: 'cm1', authorId: null, sponsor: 'كول تك للتكييف', type: 'tip', sponsored: true, at: iso(3, 12), likes: 5,
    body: 'خصم 20% على صيانة التكييفات قبل الصيف لأعضاء مجتمع مدينة نصر.',
    comments: [],
  },
  {
    id: 'ps5', communityId: 'cm2', authorId: 'm4', type: 'alert', at: iso(1, 8), likes: 9,
    body: 'تنبيه: المياه هتقطع بكرة من 9 الصبح لـ 3 العصر في شارع الحجاز.',
    comments: [],
  },
];

export const moderationQueue = [
  { id: 'mq1', postId: 'ps3', community: 'مجتمع مدينة نصر', reason: 'إعلان غير معلن', reporter: 'هبة ي.', at: iso(0, 12), status: 'open', excerpt: 'بنصح بمصطفى حسن للكهرباء…' },
  { id: 'mq2', postId: 'ps5', community: 'مجتمع مصر الجديدة', reason: 'معلومة غير صحيحة', reporter: 'سارة م.', at: iso(1, 9), status: 'open', excerpt: 'تنبيه: المياه هتقطع بكرة…' },
  { id: 'mq3', postId: 'ps2', community: 'مجتمع مدينة نصر', reason: 'محتوى مكرر', reporter: 'أحمد ع.', at: iso(4, 15), status: 'resolved', excerpt: 'قبل ما تغيّر خلاط المطبخ…' },
];

// ---------- Admin: rewards ----------
export const pointsRules = [
  { id: 'pr1', action: 'خدمة مكتملة (لكل 100 جنيه)', points: 10, active: true },
  { id: 'pr2', action: 'تقييم موثّق بعد الخدمة', points: 30, active: true },
  { id: 'pr3', action: 'أول طلب على المنصة', points: 200, active: true },
  { id: 'pr4', action: 'دعوة صديق أكمل أول طلب', points: 150, active: false },
  { id: 'pr5', action: 'مساعدة في المجتمع (إجابة مفيدة)', points: 5, active: true },
];

export const pointsTransactions = [
  { id: 'pt1', user: 'منى عادل', kind: 'earn', reason: 'خدمة مكتملة #1012', points: 150, at: iso(1), status: 'done' },
  { id: 'pt2', user: 'أحمد سمير', kind: 'redeem', reason: 'كوبون 100 جنيه تكييف', points: -650, at: iso(1), status: 'done' },
  { id: 'pt3', user: 'سارة محمود', kind: 'earn', reason: 'تقييم موثّق #1036', points: 30, at: iso(2), status: 'disputed', dispute: 'العميلة بتقول إن نقاط الخدمة المكتملة ما اتضافتش، واتضاف بس نقاط التقييم.' },
  { id: 'pt4', user: 'كريم فتحي', kind: 'adjust', reason: 'تعديل يدوي: تعويض عن تأخير', points: 100, at: iso(4), status: 'done' },
  { id: 'pt5', user: 'منى عادل', kind: 'redeem', reason: 'خصم 15% سباكة', points: -400, at: iso(6), status: 'done' },
];

export const partners = [
  { id: 'pa1', name: 'كار سبا', category: 'عناية بالسيارات', offers: 2, redemptions: 140, status: 'approved' },
  { id: 'pa2', name: 'هوم ستور', category: 'أدوات منزلية', offers: 1, redemptions: 62, status: 'approved' },
  { id: 'pa3', name: 'فيكس إت', category: 'فحص وصيانة', offers: 1, redemptions: 0, status: 'pending' },
];

export const redemptions = [
  { id: 'rd1', user: 'منى عادل', reward: 'خصم 15% سباكة', points: 400, at: iso(6), status: 'used' },
  { id: 'rd2', user: 'أحمد سمير', reward: 'كوبون 100 جنيه تكييف', points: 650, at: iso(1), status: 'active' },
  { id: 'rd3', user: 'سارة محمود', reward: 'غسيل عربية مجاني', points: 900, at: iso(9), status: 'expired' },
];

export const serviceCategories = [
  { id: 'plumbing', name: 'سباكة', providers: 128, requests: 940, active: true },
  { id: 'electrical', name: 'كهرباء', providers: 96, requests: 710, active: true },
  { id: 'ac', name: 'تكييف وتبريد', providers: 54, requests: 380, active: true },
  { id: 'carpentry', name: 'نجارة', providers: 61, requests: 290, active: true },
  { id: 'painting', name: 'دهانات', providers: 40, requests: 210, active: true },
  { id: 'roadside', name: 'المساعدة على الطريق', providers: 22, requests: 75, active: true, isNew: true },
  { id: 'cleaning', name: 'تنظيف', providers: 33, requests: 160, active: false },
];
