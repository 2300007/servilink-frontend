// Placeholder data for development only. Demo content from the frames must not ship.
// `icon` maps to components/common/CategoryIcon; `accent` is the mobile icon-tile colour (M01).
export const categories = [
  { id: 'plumbing', name: 'سباكة', short: 'سباكة', description: 'تسريبات، تركيب حنفيات وسخانات، صيانة مواسير', icon: 'droplet', accent: 'orange' },
  { id: 'electrical', name: 'كهرباء', short: 'كهرباء', description: 'أعطال، تركيب إضاءة ومفاتيح، تمديدات', icon: 'zap', accent: 'teal' },
  { id: 'ac', name: 'تكييف وتبريد', short: 'تكييف', description: 'تركيب وصيانة وتنظيف التكييفات', icon: 'snowflake', accent: 'teal' },
  { id: 'carpentry', name: 'نجارة', short: 'نجارة', description: 'تصليح أبواب وأثاث، تركيب مطابخ', icon: 'hammer', accent: 'orange' },
  { id: 'painting', name: 'دهانات', short: 'دهانات', description: 'دهان شقق، معالجة رطوبة، ديكور', icon: 'paint', accent: 'teal' },
  { id: 'cleaning', name: 'تنظيف', short: 'تنظيف', description: 'تنظيف شقق ومكاتب بعد التشطيب', icon: 'sparkles', accent: 'teal' },
  { id: 'appliances', name: 'صيانة أجهزة', short: 'صيانة أجهزة', description: 'غسالات، ثلاجات، أجهزة منزلية', icon: 'wrench', accent: 'orange' },
  { id: 'moving', name: 'نقل وتركيب', short: 'نقل وتركيب', description: 'نقل عفش، فك وتركيب', icon: 'briefcase', accent: 'teal' },
];

// Chips under the hero search ("ابدأ بتصنيف:")
export const featuredCategoryIds = ['plumbing', 'electrical', 'ac', 'carpentry', 'cleaning'];
