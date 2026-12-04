import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import TextField from './TextField.jsx';
import styles from './PasswordField.module.css';

const PasswordField = forwardRef(function PasswordField(props, ref) {
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      ref={ref}
      type={visible ? 'text' : 'password'}
      dir="ltr"
      endAdornment={
        <button
          type="button"
          className={styles.toggle}
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
          aria-pressed={visible}
        >
          {visible ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
        </button>
      }
      {...props}
    />
  );
});

export default PasswordField;
