import { Battery, Car, Fuel, KeyRound, Truck, Wrench } from 'lucide-react';

export const PROBLEM_ICON = { truck: Truck, battery: Battery, car: Car, fuel: Fuel, key: KeyRound, wrench: Wrench };
export const RS_STATUS = {
  searching: { label: 'بندوّر على مقدم خدمة', tone: 'progress' },
  sent: { label: 'تم الإرسال', tone: 'info' },
  accepted: { label: 'تم القبول', tone: 'info' },
  on_the_way: { label: 'في الطريق إليك', tone: 'progress' },
  arrived: { label: 'وصل', tone: 'teal' },
  completed: { label: 'مكتمل', tone: 'success' },
  cancelled: { label: 'ملغي', tone: 'danger' },
};
export const RS_FLOW = ['sent', 'accepted', 'on_the_way', 'arrived', 'completed'];
export const range = (r, unit) => (r ? `${r[0]}–${r[1]} ${unit}` : '—');
