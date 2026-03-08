import type { Book, Participant } from '../../types/data';
import styles from './Footer.module.css';

interface Props {
  books: Book[];
  participants: Participant[];
}

export function Footer({ books, participants }: Props) {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer} role="contentinfo">
      <div className={`container ${styles.inner}`}>
        {/* Top row */}
        <div className={styles.top}>
          <div className={styles.left}>
            <p className={styles.copy}>
              © Литературный кружок 2011–{year}
            </p>
            <p className={styles.stats}>
              {books.length || 183}&nbsp;книг&nbsp;·&nbsp;
              {participants.length || 9}&nbsp;участниц&nbsp;·&nbsp;
              15&nbsp;лет
            </p>
          </div>

          <p className={styles.page} aria-hidden="true">
            СТРАНИЦА 09
          </p>

          <p className={styles.stamp} aria-hidden="true">
            ФЕВ.&nbsp;2026&nbsp;·&nbsp;РОССИЯ
          </p>
        </div>

        {/* Bottom row */}
        <div className={styles.bottom}>
          <p className={styles.tagline}>
            Каждая книга — разговор. Каждый разговор — память.
          </p>
        </div>
      </div>
    </footer>
  );
}
