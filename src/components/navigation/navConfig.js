import { Briefcase, ClipboardList, History, Home, Inbox, LayoutGrid, MessageCircle, Search, Sparkles, User } from 'lucide-react';
import { PATHS } from '../../routes/paths.js';

// Signed-in navigation (06 / 08 top bar; M20 / M40 tab bar).
export const NAV = {
  customer: [
    { label: 'الرئيسية', to: PATHS.customerDashboard, end: true },
    { label: 'ابحث عن خدمة', to: PATHS.findServices },
    { label: 'طلباتي', to: PATHS.myRequests },
    { label: 'الرسائل', to: PATHS.customerMessages },
    { label: 'المكافآت', to: PATHS.rewards },
    { label: 'المجتمع', to: PATHS.community },
    { label: 'المساعد الذكي', to: PATHS.aiAssistant, icon: Sparkles },
    { label: 'السجل', to: PATHS.customerHistory, icon: History },
  ],
  provider: [
    { label: 'لوحة التحكم', to: PATHS.providerDashboard, end: true },
    { label: 'الطلبات الواردة', to: PATHS.incomingRequests },
    { label: 'الرسائل', to: PATHS.providerMessages },
    { label: 'ملفي وخدماتي', to: PATHS.providerProfileEditor },
    { label: 'السجل', to: PATHS.providerHistory },
  ],
};

export const TABS = {
  customer: [
    { label: 'الرئيسية', to: PATHS.customerDashboard, icon: Home, end: true },
    { label: 'بحث', to: PATHS.findServices, icon: Search },
    { label: 'طلباتي', to: PATHS.myRequests, icon: ClipboardList },
    { label: 'الرسائل', to: PATHS.customerMessages, icon: MessageCircle },
    { label: 'حسابي', to: PATHS.customerProfile, icon: User },
  ],
  provider: [
    { label: 'الرئيسية', to: PATHS.providerDashboard, icon: LayoutGrid, end: true },
    { label: 'الطلبات', to: PATHS.incomingRequests, icon: Inbox },
    { label: 'الرسائل', to: PATHS.providerMessages, icon: MessageCircle },
    { label: 'ملفي', to: PATHS.providerProfileEditor, icon: Briefcase },
    { label: 'حسابي', to: PATHS.providerVerification, icon: User },
  ],
};

export const ROLE_LABEL = { customer: 'عميل', provider: 'مقدم خدمة', admin: 'مشرف' };
