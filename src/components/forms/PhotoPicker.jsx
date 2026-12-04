import { useEffect, useMemo, useRef } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { MAX_DOCUMENT_BYTES } from '../../utils/validation.js';
import styles from './PhotoPicker.module.css';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/*
 * «أرفق صور للمشكلة (اختياري، حتى 5 صور)» (12 / M23). Thumbnails with remove buttons.
 * Invalid files (type / > 10 MB) are reported through onError instead of being added.
 */
export default function PhotoPicker({ files, onChange, max = 5, onError, label = 'أرفق صور للمشكلة (اختياري، حتى 5 صور)' }) {
  const inputRef = useRef(null);
  const urls = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => urls.forEach((u) => URL.revokeObjectURL(u)), [urls]);

  const add = (list) => {
    const picked = [...list];
    const valid = picked.filter((f) => IMAGE_TYPES.includes(f.type) && f.size <= MAX_DOCUMENT_BYTES);
    if (valid.length < picked.length) onError?.('بعض الملفات غير مدعومة أو أكبر من 10 ميجابايت');
    const next = [...files, ...valid].slice(0, max);
    if (files.length + valid.length > max) onError?.(`الحد الأقصى ${max} صور`);
    onChange(next);
  };

  return (
    <div className={styles.wrap}>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className={styles.hidden}
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          add(e.target.files);
          e.target.value = '';
        }}
      />
      <button type="button" className={styles.add} onClick={() => inputRef.current?.click()} disabled={files.length >= max}>
        <ImagePlus size={20} aria-hidden="true" />
        {label}
      </button>
      {files.length > 0 && (
        <ul className={styles.thumbs}>
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`} className={styles.thumb}>
              <img src={urls[i]} alt={f.name} />
              <button type="button" className={styles.remove} aria-label={`حذف ${f.name}`} onClick={() => onChange(files.filter((_, j) => j !== i))}>
                <X size={14} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
