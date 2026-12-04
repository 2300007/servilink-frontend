import { useRef } from 'react';
import { cx } from '../../utils/classNames.js';
import { normalizeDigits } from '../../utils/validation.js';
import styles from './OtpInput.module.css';

// One box per digit. Codes are always entered left-to-right (as in M05), also in RTL.
// Supports typing, Backspace, arrow keys, and pasting the whole code.
export default function OtpInput({ length = 6, value, onChange, error, label = 'رمز التحقق', autoFocus }) {
  const refs = useRef([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? '');

  const focus = (i) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus();

  const setAt = (i, d) => {
    const next = digits.slice();
    next[i] = d;
    onChange(next.join('').slice(0, length));
  };

  const onInput = (i) => (e) => {
    const typed = normalizeDigits(e.target.value).replace(/\D/g, '');
    if (!typed) return setAt(i, '');
    if (typed.length > 1) return fill(i, typed); // autofill / fast typing
    setAt(i, typed);
    focus(i + 1);
  };

  const fill = (start, text) => {
    const next = digits.slice();
    text.split('').forEach((d, k) => {
      if (start + k < length) next[start + k] = d;
    });
    onChange(next.join(''));
    focus(start + text.length);
  };

  const onKeyDown = (i) => (e) => {
    if (e.key === 'Backspace' && !digits[i]) {
      e.preventDefault();
      setAt(i - 1, '');
      focus(i - 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focus(i - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      focus(i + 1);
    }
  };

  const onPaste = (i) => (e) => {
    const text = normalizeDigits(e.clipboardData.getData('text')).replace(/\D/g, '');
    if (!text) return;
    e.preventDefault();
    fill(i, text);
  };

  return (
    <div className={styles.group} dir="ltr" role="group" aria-label={label}>
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => (refs.current[i] = el)}
          className={cx(styles.box, d && styles.filled, error && styles.invalid)}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={length}
          value={d}
          onChange={onInput(i)}
          onKeyDown={onKeyDown(i)}
          onPaste={onPaste(i)}
          onFocus={(e) => e.target.select()}
          aria-label={`الرقم ${i + 1} من ${length}`}
          aria-invalid={error ? 'true' : undefined}
          autoFocus={autoFocus && i === 0}
        />
      ))}
    </div>
  );
}
