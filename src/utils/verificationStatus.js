import { CircleX, Hourglass, Shield, ShieldCheck } from 'lucide-react';

// Provider verification (21 «معنى كل حالة» / A2–A3): label, badge tone and icon for each status.
export const VERIFICATION = {
  none: { label: 'لم يتم التوثيق', tone: 'neutral', icon: Shield, meaning: 'لم ترفع المستندات أو لم ترسلها بعد.' },
  pending: { label: 'قيد المراجعة', tone: 'progress', icon: Hourglass, meaning: 'أرسلت المستندات وتنتظر قرار الإدارة.' },
  verified: { label: 'تم التوثيق', tone: 'success', icon: ShieldCheck, meaning: 'وافقت الإدارة: تظهر الشارة للعملاء.' },
  rejected: { label: 'مرفوض', tone: 'danger', icon: CircleX, meaning: 'لم تتم الموافقة: يمكنك إعادة الرفع.' },
};
