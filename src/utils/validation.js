// Validation rules from Component Specifications §5 (DRAFT, product to confirm).
export const PATTERNS = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  phoneEG: /^01[0125][0-9]{8}$/,
};

export const MESSAGES = {
  required: 'هذا الحقل مطلوب',
  email: 'البريد الإلكتروني غير صحيح',
  phone: 'رقم الهاتف غير صحيح',
  emailOrPhone: 'اكتب بريد إلكتروني صحيح أو رقم هاتف مصري',
  password: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل وتحتوي على حرف ورقم',
  passwordMatch: 'كلمتا المرور غير متطابقتين',
  code: 'الرمز غير صحيح',
  document: 'الملف غير مدعوم أو أكبر من 10 ميجابايت',
  terms: 'لازم توافق على الشروط وسياسة الخصوصية للمتابعة',
  date: 'التاريخ غير صحيح',
  number: 'اكتب رقم صحيح',
  maxLength: (n) => `الحد الأقصى ${n} حرف`,
};

// Arabic-Indic digits typed on an Arabic keyboard become Western digits.
export function normalizeDigits(value = '') {
  return value.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

export function isStrongPassword(value) {
  return value.length >= 8 && /\p{L}/u.test(value) && /\d/.test(value);
}

export function isEmail(value) {
  return PATTERNS.email.test(value.trim());
}

export function isEmailOrPhone(value) {
  const v = normalizeDigits(value.trim()).replace(/[\s-]/g, '');
  return PATTERNS.email.test(v) || PATTERNS.phoneEG.test(v);
}

// Runs { field: (value, values) => message | '' } and returns only the failing fields.
export function validate(values, rules) {
  return Object.fromEntries(
    Object.entries(rules)
      .map(([name, rule]) => [name, rule(values[name] ?? '', values)])
      .filter(([, message]) => message),
  );
}

export function isPhoneEG(value) {
  return PATTERNS.phoneEG.test(normalizeDigits(value.trim()).replace(/[\s-]/g, ''));
}

// Verification documents: PDF/JPG/PNG, ≤ 10 MB (Component Specifications §5)
const DOCUMENT_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;

export function isValidDocument(file) {
  const byExt = /\.(pdf|jpe?g|png)$/i.test(file?.name ?? '');
  return !!file && (DOCUMENT_TYPES.includes(file.type) || byExt) && file.size <= MAX_DOCUMENT_BYTES;
}
