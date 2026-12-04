import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Trash2 } from 'lucide-react';
import Alert from '../../components/common/Alert.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import Button from '../../components/common/Button.jsx';
import Card from '../../components/common/Card.jsx';
import Page from '../../components/common/Page.jsx';
import { ErrorState, SkeletonCards } from '../../components/common/States.jsx';
import RadioPills from '../../components/forms/RadioPills.jsx';
import Select from '../../components/forms/Select.jsx';
import TextField from '../../components/forms/TextField.jsx';
import MobileTopBar from '../../components/navigation/MobileTopBar.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useForm } from '../../hooks/useForm.js';
import { useToast } from '../../hooks/useToast.js';
import { getLocationOptions } from '../../services/catalogService.js';
import { getMyProfile, updateMyProfile } from '../../services/profileService.js';
import { PATHS } from '../../routes/paths.js';
import { MESSAGES, isEmail, isPhoneEG } from '../../utils/validation.js';
import styles from './Profile.module.css';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const RULES = {
  name: (v) => (!v.trim() ? MESSAGES.required : v.trim().length < 2 ? 'اكتب اسمك الكامل' : ''),
  phone: (v) => (!v.trim() ? MESSAGES.required : !isPhoneEG(v) ? MESSAGES.phone : ''),
  email: (v) => (v.trim() && !isEmail(v) ? MESSAGES.email : ''),
  birthDate: (v) => (!v ? MESSAGES.required : new Date(v) >= new Date() ? MESSAGES.date : ''),
  gender: (v) => (!v ? 'اختار النوع' : ''),
  areaId: (v) => (!v ? 'اختار المنطقة' : ''),
};

// 18 Customer Profile — Edit / M36. Changes are saved only on «حفظ التغييرات».
export default function CustomerProfileEditPage() {
  const [retry, setRetry] = useState(0);
  const profile = useAsync(getMyProfile, [retry]);
  const locations = useAsync(getLocationOptions, []);

  const shell = (content) => (
    <>
      <MobileTopBar title="تعديل الملف" fallback={PATHS.customerProfile} />
      <Page
        title="تعديل الملف الشخصي"
        subtitle="التغييرات لا تُحفظ إلا بعد الضغط على «حفظ التغييرات»."
        crumbs={[{ label: 'ملفي الشخصي', to: PATHS.customerProfile }, { label: 'تعديل' }]}
        className={styles.editPage}
      >
        {content}
      </Page>
    </>
  );

  if (profile.error) return shell(<ErrorState onRetry={() => setRetry((n) => n + 1)} />);
  if (profile.loading) return shell(<SkeletonCards count={2} lines={4} />);
  return shell(<EditForm profile={profile.data} areaOptions={locations.data ?? []} />);
}

function EditForm({ profile, areaOptions }) {
  const navigate = useNavigate();
  const toast = useToast();
  const { updateUser } = useAuth();
  const fileRef = useRef(null);
  const [photo, setPhoto] = useState(undefined); // File | null (remove) | undefined (keep)
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const { values, bind, setValue, errors, validateFields, registerRef } = useForm(
    {
      name: profile.name,
      phone: profile.phone,
      email: profile.email ?? '',
      birthDate: profile.birthDate ?? '',
      gender: profile.gender ?? '',
      areaId: profile.areaId,
    },
    RULES,
  );

  const preview = useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);
  const shownPhoto = photo === null ? null : preview ?? profile.photo;

  const pick = (file) => {
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type) || file.size > 10 * 1024 * 1024) {
      toast('الصورة غير مدعومة أو أكبر من 10 ميجابايت', 'danger');
      return;
    }
    setPhoto(file);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validateFields(Object.keys(RULES))) return;
    setSaving(true);
    setFormError('');
    try {
      const saved = await updateMyProfile({ ...values, photo });
      updateUser({ name: saved.name, photo: saved.photo });
      toast('تم حفظ التغييرات', 'success');
      navigate(PATHS.customerProfile);
    } catch (err) {
      setFormError(err?.message || 'تعذّر حفظ التغييرات، حاول مرة أخرى');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className={styles.form}>
      {formError && <Alert tone="danger">{formError}</Alert>}
      <Card title="الصورة الشخصية">
        <div className={styles.photoRow}>
          <Avatar name={values.name || profile.name} src={shownPhoto} size={96} />
          <div className={styles.photoText}>
            <p className={styles.muted}>صورة مربعة وواضحة (JPG أو PNG، حتى 10 ميجابايت).</p>
            <div className={styles.photoActions}>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={(e) => {
                  pick(e.target.files[0]);
                  e.target.value = '';
                }}
              />
              <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
                <Camera size={16} aria-hidden="true" />
                تغيير الصورة
              </Button>
              {shownPhoto && (
                <Button variant="ghost" size="sm" onClick={() => setPhoto(null)}>
                  <Trash2 size={16} aria-hidden="true" />
                  حذف الصورة
                </Button>
              )}
            </div>
          </div>
        </div>
      </Card>

      <Card title="البيانات الشخصية">
        <div className={styles.grid}>
          <TextField label="الاسم الكامل" required autoComplete="name" {...bind('name')} />
          <TextField label="رقم الهاتف" required type="tel" inputMode="tel" dir="ltr" autoComplete="tel" placeholder="01X XXXX XXXX" {...bind('phone')} />
          <TextField label="البريد الإلكتروني (اختياري)" type="email" dir="ltr" autoComplete="email" placeholder="name@example.com" {...bind('email')} />
          <TextField label="تاريخ الميلاد" required type="date" max={new Date().toISOString().slice(0, 10)} {...bind('birthDate')} />
          <RadioPills
            label="النوع"
            required
            name="gender"
            ref={registerRef('gender')}
            options={[
              { value: 'male', label: 'ذكر' },
              { value: 'female', label: 'أنثى' },
            ]}
            value={values.gender}
            onChange={(v) => setValue('gender', v)}
            error={errors.gender}
          />
          <Select label="الموقع" required placeholder="اختر المحافظة / المنطقة" options={areaOptions} {...bind('areaId')} />
        </div>
      </Card>

      <div className={styles.formActions}>
        <Button type="submit" variant="cta" size="lg" loading={saving}>
          حفظ التغييرات
        </Button>
        <Button to={PATHS.customerProfile} variant="secondary" size="lg">
          إلغاء
        </Button>
      </div>
    </form>
  );
}
