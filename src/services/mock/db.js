/*
 * In-memory mock database (development only; demo content from the frames must not ship).
 * Services mutate it so flows work end to end (send a request → provider accepts → rate …).
 * It resets on page reload.
 */
// Dates are relative to today. «Today» times that have not happened yet are pulled into the past
// (keeping their order) so new messages/requests always sort after the demo data.
const NOW = new Date();
const iso = (daysAgo, hour = 10) => {
  const d = new Date(NOW);
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, 30, 0, 0);
  if (daysAgo === 0 && d > NOW) return new Date(NOW.getTime() - (25 - hour) * 10 * 60000).toISOString();
  return d.toISOString();
};
const ahead = (days) => iso(-days);

export const CURRENT = { customerId: 'c1', providerId: 'p1', adminId: 'a1' };

export const customers = [
  { id: 'c1', name: 'منى عادل', phone: '01012345678', email: 'mona.adel@example.com', area: 'مدينة نصر', gender: 'female', birthDate: '1994-03-18', joinedAt: iso(120), status: 'active' },
  { id: 'c2', name: 'أحمد سمير', phone: '01198765432', email: '', area: 'مصر الجديدة', gender: 'male', birthDate: '1990-07-02', joinedAt: iso(60), status: 'active' },
  { id: 'c3', name: 'سارة محمود', phone: '01234567890', email: 'sara.m@example.com', area: 'التجمع الخامس', gender: 'female', birthDate: '1997-11-11', joinedAt: iso(30), status: 'active' },
  { id: 'c4', name: 'كريم فتحي', phone: '01511223344', email: '', area: 'الدقي', gender: 'male', birthDate: '1988-01-25', joinedAt: iso(200), status: 'suspended' },
];

// status: pending | accepted | in_progress | awaiting_confirmation | completed | rejected | cancelled
export const requests = [
  {
    id: 'r1', number: 1042, customerId: 'c1', providerId: 'p1', categoryId: 'plumbing', title: 'تصليح تسريب تحت الحوض',
    description: 'فيه تسريب مياه تحت حوض المطبخ من ناحية المواسير، والأرضية بتتبل كل يوم.',
    area: 'مدينة نصر', address: 'شارع عباس العقاد', preferredDate: ahead(8), preferredTime: 'evening', createdAt: iso(0, 9), status: 'pending',
    photos: [], history: [{ status: 'pending', at: iso(0, 9) }],
  },
  {
    id: 'r2', number: 1039, customerId: 'c1', providerId: 'p2', categoryId: 'electrical', title: 'تركيب نجفة',
    description: 'تركيب نجفة في الصالة، السقف ارتفاعه 3 متر.', area: 'مدينة نصر', address: 'شارع مكرم عبيد',
    preferredDate: ahead(6), preferredTime: 'morning', createdAt: iso(2), status: 'accepted', scheduledAt: ahead(6),
    photos: [], history: [{ status: 'pending', at: iso(2) }, { status: 'accepted', at: iso(1) }],
  },
  {
    id: 'r3', number: 1031, customerId: 'c1', providerId: 'p1', categoryId: 'plumbing', title: 'تركيب سخان',
    description: 'تركيب سخان غاز جديد مكان القديم.', area: 'مدينة نصر', address: 'شارع الطيران',
    preferredDate: iso(1), preferredTime: 'morning', createdAt: iso(6), status: 'awaiting_confirmation', scheduledAt: iso(1),
    providerConfirmedAt: iso(0, 8), photos: [],
    history: [{ status: 'pending', at: iso(6) }, { status: 'accepted', at: iso(5) }, { status: 'in_progress', at: iso(1) }, { status: 'awaiting_confirmation', at: iso(0, 8) }],
  },
  {
    id: 'r4', number: 1012, customerId: 'c1', providerId: 'p1', categoryId: 'plumbing', title: 'تغيير خلاط',
    description: 'تغيير خلاط الحمام.', area: 'مدينة نصر', address: '', preferredDate: iso(20), preferredTime: 'afternoon',
    createdAt: iso(24), status: 'completed', completedAt: iso(20), rating: { stars: 5, comment: 'شغل ممتاز وفي الميعاد.', at: iso(19) },
    history: [{ status: 'pending', at: iso(24) }, { status: 'accepted', at: iso(23) }, { status: 'completed', at: iso(20) }],
  },
  {
    id: 'r5', number: 1018, customerId: 'c1', providerId: 'p3', categoryId: 'carpentry', title: 'تصليح باب دولاب',
    description: 'مفصلة باب الدولاب مكسورة.', area: 'مدينة نصر', address: '', preferredDate: iso(12), preferredTime: 'morning',
    createdAt: iso(15), status: 'completed', completedAt: iso(12),
    history: [{ status: 'pending', at: iso(15) }, { status: 'accepted', at: iso(14) }, { status: 'completed', at: iso(12) }],
  },
  {
    id: 'r6', number: 1007, customerId: 'c1', providerId: 'p2', categoryId: 'electrical', title: 'تمديد سلك تكييف',
    description: 'تمديد خط كهرباء مستقل للتكييف.', area: 'مدينة نصر', address: '', preferredDate: iso(28), preferredTime: 'evening',
    createdAt: iso(30), status: 'rejected', rejectReason: 'مش متاح في الموعد ده، ممكن نحدد موعد تاني.',
    history: [{ status: 'pending', at: iso(30) }, { status: 'rejected', at: iso(29) }],
  },
  {
    id: 'r7', number: 1003, customerId: 'c1', providerId: 'p3', categoryId: 'carpentry', title: 'تركيب رفوف',
    description: 'تركيب 3 رفوف خشب في الأوضة.', area: 'مدينة نصر', address: '', preferredDate: iso(40), preferredTime: 'morning',
    createdAt: iso(42), status: 'cancelled', cancelReason: 'اتحلت المشكلة.',
    history: [{ status: 'pending', at: iso(42) }, { status: 'cancelled', at: iso(41) }],
  },
  {
    id: 'r8', number: 1044, customerId: 'c2', providerId: 'p1', categoryId: 'plumbing', title: 'تسليك بالوعة الحمام',
    description: 'البالوعة مسدودة والمياه بترجع.', area: 'مصر الجديدة', address: 'شارع الحجاز', preferredDate: ahead(2),
    preferredTime: 'morning', createdAt: iso(0, 11), status: 'pending', history: [{ status: 'pending', at: iso(0, 11) }],
  },
  {
    id: 'r9', number: 1036, customerId: 'c3', providerId: 'p1', categoryId: 'plumbing', title: 'كشف تسريب في الحيطة',
    description: 'فيه رطوبة في حيطة الحمام.', area: 'التجمع الخامس', address: '', preferredDate: ahead(3), preferredTime: 'afternoon',
    createdAt: iso(3), status: 'accepted', scheduledAt: ahead(3), history: [{ status: 'pending', at: iso(3) }, { status: 'accepted', at: iso(2) }],
  },
  {
    id: 'r10', number: 1021, customerId: 'c3', providerId: 'p1', categoryId: 'plumbing', title: 'تركيب حوض مطبخ',
    description: 'تركيب حوض استانلس جديد.', area: 'التجمع الخامس', address: '', preferredDate: iso(10), preferredTime: 'morning',
    createdAt: iso(11), status: 'completed', completedAt: iso(10), rating: { stars: 4, comment: 'كويس جدًا.', at: iso(9) },
    history: [{ status: 'pending', at: iso(11) }, { status: 'accepted', at: iso(11) }, { status: 'completed', at: iso(10) }],
  },
  {
    id: 'r11', number: 1009, customerId: 'c4', providerId: 'p1', categoryId: 'plumbing', title: 'تصليح سيفون',
    description: 'السيفون بيسرّب.', area: 'الدقي', address: '', preferredDate: iso(25), preferredTime: 'evening', createdAt: iso(26),
    status: 'rejected', rejectReason: 'المنطقة خارج نطاق عملي.', history: [{ status: 'pending', at: iso(26) }, { status: 'rejected', at: iso(26) }],
  },
];

// One conversation per customer–provider pair, linked to their requests.
export const conversations = [
  {
    id: 'cv1', customerId: 'c1', providerId: 'p1',
    messages: [
      { id: 'm1', from: 'customer', text: 'السلام عليكم، عندي تسريب تحت حوض المطبخ.', at: iso(0, 9) },
      { id: 'm2', from: 'provider', text: 'وعليكم السلام، أهلًا. ممكن صورة للتسريب؟', at: iso(0, 10) },
    ],
    readBy: { customer: iso(0, 10), provider: iso(0, 9) },
  },
  {
    id: 'cv2', customerId: 'c1', providerId: 'p2',
    messages: [
      { id: 'm3', from: 'customer', text: 'هل ينفع يوم الخميس الصبح؟', at: iso(1, 18) },
      { id: 'm4', from: 'provider', text: 'تمام، أقدر أجي يوم الخميس.', at: iso(1, 19) },
      { id: 'm5', from: 'provider', text: 'هكون عندك الساعة 10.', at: iso(1, 19) },
    ],
    readBy: { customer: iso(1, 18), provider: iso(1, 19) },
  },
  {
    id: 'cv3', customerId: 'c3', providerId: 'p1',
    messages: [{ id: 'm6', from: 'customer', text: 'الرطوبة باينة في الحيطة كلها تقريبًا.', at: iso(2, 14) }],
    readBy: { customer: iso(2, 14), provider: null },
  },
];

// role: customer | provider | admin. type drives the icon.
export const notifications = [
  { id: 'n11', role: 'customer', userId: 'c1', type: 'points', title: 'كسبت 150 نقطة على «تغيير خلاط»', body: 'المكافآت', at: iso(0, 12), read: false, link: { kind: 'points' } },
  { id: 'n12', role: 'customer', userId: 'c1', type: 'community', title: 'هبة ي. ردّت على منشورك في مجتمع مدينة نصر', body: 'المجتمع', at: iso(0, 10), read: false, link: { kind: 'community', id: 'ps1' } },
  { id: 'n13', role: 'customer', userId: 'c1', type: 'roadside', title: 'ونش الدلتا في الطريق إليك (يوصل خلال 15–25 دقيقة تقديريًا)', body: 'المساعدة على الطريق', at: iso(0, 9), read: false, link: { kind: 'roadside', id: 'rs1' } },
  { id: 'n14', role: 'customer', userId: 'c1', type: 'reward', title: 'تم استبدال «خصم 15% سباكة»، الكود جاهز', body: 'المكافآت', at: iso(6), read: true, link: { kind: 'reward' } },
  { id: 'n1', role: 'customer', userId: 'c1', type: 'accepted', title: 'قبل مقدم الخدمة طلبك «تركيب نجفة»', body: 'تم قبول الطلب', at: iso(0, 11), read: false, link: { kind: 'request', id: 'r2' } },
  { id: 'n2', role: 'customer', userId: 'c1', type: 'confirm', title: 'أنهى مقدم الخدمة «تركيب سخان»؟ أكّد الإتمام وقيّم الخدمة', body: 'بانتظار تأكيدك', at: iso(0, 8), read: false, link: { kind: 'request', id: 'r3' } },
  { id: 'n3', role: 'customer', userId: 'c1', type: 'message', title: 'رسالة جديدة من محمد عبد الله', body: 'الرسائل', at: iso(0, 10), read: true, link: { kind: 'chat', id: 'cv1' } },
  { id: 'n4', role: 'customer', userId: 'c1', type: 'rejected', title: 'اعتذر مقدم الخدمة عن طلب «تمديد سلك تكييف»', body: 'تم الرفض', at: iso(29), read: true, link: { kind: 'request', id: 'r6' } },
  { id: 'n5', role: 'provider', userId: 'p1', type: 'request', title: 'طلب جديد: «تسليك بالوعة الحمام»', body: 'من أحمد سمير', at: iso(0, 11), read: false, link: { kind: 'request', id: 'r8' } },
  { id: 'n6', role: 'provider', userId: 'p1', type: 'request', title: 'طلب جديد: «تصليح تسريب تحت الحوض»', body: 'من منى عادل', at: iso(0, 9), read: false, link: { kind: 'request', id: 'r1' } },
  { id: 'n7', role: 'provider', userId: 'p1', type: 'message', title: 'رسالة جديدة من سارة محمود', body: 'الرسائل', at: iso(2, 14), read: true, link: { kind: 'chat', id: 'cv3' } },
  { id: 'n8', role: 'provider', userId: 'p1', type: 'review', title: 'قيّمتك منى عادل بـ 5 نجوم', body: 'تقييم جديد', at: iso(19), read: true, link: { kind: 'request', id: 'r4' } },
  { id: 'n9', role: 'admin', userId: 'a1', type: 'verification', title: 'طلب توثيق جديد من حسام الدين', body: 'التوثيقات', at: iso(0, 7), read: false, link: { kind: 'verification', id: 'p5' } },
  { id: 'n10', role: 'admin', userId: 'a1', type: 'report', title: 'بلاغ جديد على محادثة', body: 'البلاغات', at: iso(1, 16), read: false, link: { kind: 'report', id: 'rp1' } },
];

// Admin: reports raised by users.
export const reports = [
  { id: 'rp1', reporterId: 'c3', reporterRole: 'customer', targetId: 'p4', targetRole: 'provider', reason: 'سلوك غير لائق', priority: 'medium', context: 'محادثة', details: 'مقدم الخدمة رد بأسلوب مش كويس في المحادثة.', at: iso(1, 16), status: 'open' },
  { id: 'rp2', reporterId: 'p1', reporterRole: 'provider', targetId: 'c4', targetRole: 'customer', reason: 'عدم الالتزام بالموعد', priority: 'urgent', context: 'طلب #1009', details: 'العميل مكانش موجود في الموعد المتفق عليه مرتين.', at: iso(5), status: 'open' },
  { id: 'rp3', reporterId: 'c2', reporterRole: 'customer', targetId: 'p3', targetRole: 'provider', reason: 'سعر مختلف عن المتفق عليه', priority: 'low', context: 'طلب', details: '', at: iso(14), status: 'resolved' },
];

export const TIME_SLOTS = [
  { value: 'morning', label: 'صباحًا (9 – 12)' },
  { value: 'afternoon', label: 'ظهرًا (12 – 4)' },
  { value: 'evening', label: 'مساءً (4 – 9)' },
];

// Reviews shown on provider profiles. Rating a completed request adds one here.
export const reviews = [
  { id: 'rv1', providerId: 'p1', customerName: 'منى عادل', stars: 5, comment: 'شغل ممتاز وفي الميعاد.', at: iso(19), requestId: 'r4' },
  { id: 'rv2', providerId: 'p1', customerName: 'سارة محمود', stars: 4, comment: 'كويس جدًا.', at: iso(9), requestId: 'r10' },
  { id: 'rv3', providerId: 'p1', customerName: 'خالد يوسف', stars: 5, comment: 'محترم وسعره مناسب.', at: iso(45) },
  { id: 'rv4', providerId: 'p2', customerName: 'نهى إبراهيم', stars: 5, comment: 'شاطر جدًا وسريع.', at: iso(33) },
  { id: 'rv5', providerId: 'p2', customerName: 'طارق سامي', stars: 4, comment: '', at: iso(50) },
  { id: 'rv6', providerId: 'p3', customerName: 'ريم عاطف', stars: 5, comment: 'تشطيب نضيف.', at: iso(22) },
];

// Admin accounts (A0). Mock sign-in lands on a1.
export const admins = [{ id: 'a1', name: 'أحمد سامي', email: 'admin@servilink.com', title: 'مشرف عام' }];
