import styles from './Hero.module.css';

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-heading">
      <div className={`container ${styles.inner}`}>

        {/* ── Left: typographic statement ── */}
        <div className={styles.left}>
          <p className={styles.kicker} aria-hidden="true">
            ЛИТЕРАТУРНЫЙ КРУЖОК
          </p>

          <h1 id="hero-heading" className={styles.year}>
            2011
            <span className={styles.dash} aria-hidden="true"> — </span>
            2026
          </h1>

          <p className={styles.sub}>
            15 лет<br />
            совместного чтения
          </p>

          <div className={styles.divider} aria-hidden="true" />

          <figure className={styles.epigraph}>
            <blockquote>
              «Друзья мои, прекрасен наш союз!»
            </blockquote>
            <figcaption>А. С. Пушкин</figcaption>
          </figure>
        </div>
      </div>

      {/* Bottom edge hairline + scroll hint */}
      <div className={styles.bottom} aria-hidden="true">
        <span className={styles.scrollHint}>↓ прокрутите</span>
      </div>
    </section>
  );
}
