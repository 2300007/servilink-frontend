import { forwardRef, useRef } from 'react';
import { FileText, Plus, RefreshCw, Trash2, Upload } from 'lucide-react';
import { useIsMobile } from '../../hooks/useMediaQuery.js';
import { cx } from '../../utils/classNames.js';
import FormField from './FormField.jsx';
import styles from './FileUpload.module.css';

export const DOCUMENT_ACCEPT = '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png';

/*
 * One file slot (R5 / M16): empty → drop zone; filled → file row with «استبدال» and «حذف».
 * Deleting is confirmed by the parent (Modal «حذف الملف؟»), so `onRemove` just asks.
 * The design's "choose source" modal (device / camera / Google Drive) is not built yet:
 * the button opens the system picker, which offers the camera on phones.
 */
const FileUpload = forwardRef(function FileUpload(
  { label, required, hint, error, file, onSelect, onRemove, accept = DOCUMENT_ACCEPT, id },
  ref,
) {
  const inputRef = useRef(null);
  const isMobile = useIsMobile();
  const pick = () => inputRef.current?.click();

  const onFiles = (files) => files?.[0] && onSelect(files[0]);

  return (
    <FormField label={label} required={required} hint={hint} error={error} id={id}>
      {(fieldProps) => (
        <>
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            className={styles.hiddenInput}
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => {
              onFiles(e.target.files);
              e.target.value = ''; // allow picking the same file again
            }}
          />
          {file ? (
            <FileRow file={file} onReplace={pick} onRemove={onRemove} />
          ) : (
            <button
              ref={ref}
              type="button"
              className={cx(styles.dropzone, error && styles.invalid)}
              onClick={pick}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                onFiles(e.dataTransfer.files);
              }}
              {...fieldProps}
            >
              <span className={styles.uploadTile} aria-hidden="true">
                <Upload size={22} />
              </span>
              <span className={styles.dropTitle}>{isMobile ? 'اضغط لرفع صورة أو تصويرها' : 'اسحب الصورة هنا أو اختر ملفًا'}</span>
              <span className={styles.dropHint}>JPG أو PNG أو PDF</span>
              <span className={styles.chooseBtn} aria-hidden="true">
                <Upload size={16} />
                اختيار ملف
              </span>
            </button>
          )}
        </>
      )}
    </FormField>
  );
});

export default FileUpload;

export function FileRow({ file, onReplace, onRemove }) {
  return (
    <div className={styles.fileRow}>
      <span className={styles.fileTile} aria-hidden="true">
        <FileText size={22} />
      </span>
      <div className={styles.fileInfo}>
        <bdi className={styles.fileName}>{file.name}</bdi>
        <span className={styles.fileStatus}>تم الرفع</span>
      </div>
      <div className={styles.fileActions}>
        {onReplace && (
          <button type="button" className={styles.replaceBtn} onClick={onReplace}>
            <RefreshCw size={16} aria-hidden="true" />
            استبدال
          </button>
        )}
        <button type="button" className={styles.removeBtn} onClick={onRemove} aria-label={`حذف ${file.name}`}>
          <Trash2 size={16} aria-hidden="true" />
          <span className={styles.removeLabel}>حذف</span>
        </button>
      </div>
    </div>
  );
}

// «إضافة شهادة» (M16): opens the picker for another optional file.
export function AddFileButton({ label, onSelect, accept = DOCUMENT_ACCEPT }) {
  const inputRef = useRef(null);
  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className={styles.hiddenInput}
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          if (e.target.files?.[0]) onSelect(e.target.files[0]);
          e.target.value = '';
        }}
      />
      <button type="button" className={styles.addBtn} onClick={() => inputRef.current?.click()}>
        <Plus size={20} aria-hidden="true" />
        {label}
      </button>
    </>
  );
}
