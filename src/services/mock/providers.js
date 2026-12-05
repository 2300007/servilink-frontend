// Placeholder data for development only. Demo content from the frames must not ship.
// verification: verified | pending | rejected | none
const iso = (daysAgo) => new Date(Date.parse('2026-12-04T10:00:00Z') - daysAgo * 864e5).toISOString();
const doc = (name) => ({ name, type: name.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg' });

export const providers = [
  {
    id: 'p1', name: 'محمد عبد الله', categoryId: 'plumbing', categoryName: 'سباكة', area: 'مدينة نصر', workAreas: ['nasr-city', 'new-cairo', 'heliopolis'],
    phone: '01012340000', email: 'm.abdallah@example.com', experience: 10, price: 'من 150 جنيه للزيارة',
    bio: 'خبرة أكتر من 10 سنين في الصيانة المنزلية، شغل نضيف ومواعيد مظبوطة وضمان على التصليح.',
    services: ['كشف تسريبات', 'تركيب أطقم حمام', 'تركيب سخانات'], links: [{ label: 'فيسبوك', url: 'https://facebook.com' }],
    gallery: [null, null, null], verification: 'verified', verifiedAt: iso(90), joinedAt: iso(150), status: 'active',
    documents: { idFront: doc('id-front.jpg'), idBack: doc('id-back.jpg'), certificates: [doc('plumbing-cert.pdf')] },
  },
  {
    id: 'p2', name: 'مصطفى حسن', categoryId: 'electrical', categoryName: 'كهرباء', area: 'المعادي', workAreas: ['maadi', 'nasr-city'],
    phone: '01122223333', email: '', experience: 7, price: 'من 120 جنيه', bio: 'كهربائي منازل، تأسيس وتشطيب وصيانة أعطال.',
    services: ['تركيب نجف', 'تأسيس كهرباء', 'صيانة أعطال'], links: [], gallery: [null, null], verification: 'verified', verifiedAt: iso(70),
    joinedAt: iso(100), status: 'active', documents: { idFront: doc('id-front.jpg'), idBack: doc('id-back.jpg'), certificates: [] },
  },
  {
    id: 'p3', name: 'مروان فؤاد', categoryId: 'carpentry', categoryName: 'نجارة', area: 'الدقي', workAreas: ['dokki', 'mohandessin'],
    phone: '01234445555', email: '', experience: 12, price: '', bio: 'نجار موبيليا ومطابخ، تفصيل وتصليح.',
    services: ['تصليح أبواب', 'تركيب مطابخ'], links: [], gallery: [], verification: 'verified', verifiedAt: iso(40),
    joinedAt: iso(80), status: 'active', documents: { idFront: doc('id-front.jpg'), idBack: doc('id-back.jpg'), certificates: [] },
  },
  {
    id: 'p4', name: 'ياسر علي', categoryId: 'ac', categoryName: 'تكييف وتبريد', area: 'الهرم', workAreas: ['haram', 'october'],
    phone: '01555556666', email: '', experience: 5, price: 'من 200 جنيه', bio: 'تركيب وصيانة وشحن فريون لكل أنواع التكييفات.',
    services: ['تركيب تكييف', 'شحن فريون', 'تنظيف'], links: [], gallery: [null], verification: 'none',
    joinedAt: iso(20), status: 'active', documents: null,
  },
  {
    id: 'p5', name: 'حسام الدين', categoryId: 'painting', categoryName: 'دهانات', area: 'سموحة', workAreas: ['smouha', 'sidi-gaber'],
    phone: '01066667777', email: 'hossam@example.com', experience: 8, price: '', bio: 'دهانات حديثة ومعالجة رطوبة.',
    services: ['دهان شقق', 'ورق حائط'], links: [], gallery: [], verification: 'pending', submittedAt: iso(0),
    joinedAt: iso(1), status: 'active', documents: { idFront: doc('id-front.jpg'), idBack: doc('id-back.jpg'), certificates: [doc('painting-course.pdf')] },
  },
  {
    id: 'p6', name: 'عمرو سعيد', categoryId: 'cleaning', categoryName: 'تنظيف', area: 'الجيزة', workAreas: ['haram'],
    phone: '01277778888', email: '', experience: 3, price: '', bio: 'تنظيف شقق بعد التشطيب.', services: ['تنظيف شقق'], links: [],
    gallery: [], verification: 'rejected', rejectReason: 'صورة البطاقة غير واضحة، الأركان مقطوعة.', submittedAt: iso(6),
    joinedAt: iso(7), status: 'active', documents: { idFront: doc('id-front.jpg'), idBack: doc('id-back.jpg'), certificates: [] },
  },
  {
    id: 'p7', kind: 'company', name: 'شركة النور للمقاولات', categoryId: 'painting', categoryName: 'مقاولات وتشطيبات', area: 'مدينة نصر', workAreas: ['nasr-city', 'new-cairo', 'heliopolis', 'maadi'],
    phone: '01011112222', email: 'info@alnour.example.com', experience: 15, price: 'عرض سعر حسب المساحة', commercialReg: '458721', teamSize: 25,
    bio: 'شركة تشطيبات متكاملة: محارة ودهانات وسباكة وكهرباء، بفريق ثابت وإشراف هندسي وعقد مكتوب.',
    services: ['تشطيب شقق كامل', 'دهانات', 'محارة', 'تأسيس سباكة وكهرباء'], links: [{ label: 'فيسبوك', url: 'https://facebook.com' }],
    gallery: [null, null, null, null], verification: 'verified', verifiedAt: iso(200), joinedAt: iso(400), status: 'active',
    projects: [{ title: 'تشطيب شقة 150 م² — مدينة نصر', year: 2026 }, { title: 'تجديد فيلا — التجمع الخامس', year: 2025 }, { title: 'دهانات مبنى إداري — مصر الجديدة', year: 2025 }],
    team: [{ name: 'م. أحمد النور', role: 'مدير المشروعات' }, { name: 'سامح علي', role: 'رئيس الفنيين' }, { name: 'رامي حسن', role: 'فني كهرباء' }],
    documents: { idFront: doc('cr.pdf'), idBack: doc('tax-card.pdf'), certificates: [] },
  },
  {
    id: 'p8', kind: 'company', name: 'كول تك للتكييف', categoryId: 'ac', categoryName: 'تكييف وتبريد', area: 'المعادي', workAreas: ['maadi', 'nasr-city', 'dokki'],
    phone: '01033334444', email: 'hello@cooltech.example.com', experience: 9, price: 'من 250 جنيه', commercialReg: '390114', teamSize: 14,
    bio: 'تركيب وصيانة كل أنواع التكييفات، مع ضمان سنة على التركيب وقطع غيار أصلية.',
    services: ['تركيب تكييف', 'صيانة دورية', 'شحن فريون'], links: [], gallery: [null, null], verification: 'verified', verifiedAt: iso(120), joinedAt: iso(300), status: 'active',
    projects: [{ title: 'تركيب 40 وحدة — مبنى إداري', year: 2026 }, { title: 'عقد صيانة سنوي — مدرسة', year: 2025 }],
    team: [{ name: 'م. خالد سمير', role: 'مدير فني' }, { name: 'وليد محمود', role: 'فني تركيب' }],
    documents: { idFront: doc('cr.pdf'), idBack: doc('tax-card.pdf'), certificates: [] },
  },
];
