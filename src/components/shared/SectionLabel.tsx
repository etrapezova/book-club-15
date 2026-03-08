import styles from './SectionLabel.module.css';

interface Props {
  number: string;
  text: string;
}

export function SectionLabel({ number, text }: Props) {
  return (
    <div className={styles.label} aria-hidden="true">
      <span className={styles.num}>{number}</span>
      <span className={styles.sep}>—</span>
      <span className={styles.text}>{text}</span>
    </div>
  );
}
