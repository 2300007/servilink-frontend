import styles from './PagePlaceholder.module.css';

// Stand-in until the real screen is built from its PNG reference.
export default function PagePlaceholder({ title, reference }) {
  return (
    <section className={styles.card}>
      <h1>{title}</h1>
      {reference && (
        <p className={styles.ref}>
          المرجع: <span dir="ltr">{reference}</span>
        </p>
      )}
    </section>
  );
}
