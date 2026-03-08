import { useState, useEffect } from 'react';
import { SectionLabel } from '../shared/SectionLabel';
import styles from './Gallery.module.css';

const PHOTOS: { file: string; year: number }[] = [
  { file: 'photo-11.png', year: 2011 },
  { file: 'photo-10.png', year: 2012 },
  { file: 'photo-09.png', year: 2016 },
  { file: 'photo-07.png', year: 2017 },
  { file: 'photo-08.png', year: 2018 },
  { file: 'photo-06.png', year: 2019 },
  { file: 'photo-05.png', year: 2021 },
  { file: 'photo-04.png', year: 2022 },
  { file: 'photo-01.jpg', year: 2024 },
  { file: 'photo-02.jpg', year: 2025 },
  { file: 'photo-03.jpg', year: 2025 },
  { file: 'photo-14.jpg', year: 2025 },
];

export function Gallery() {
  const base = import.meta.env.BASE_URL;
  const [current, setCurrent] = useState(0);
  const [dir, setDir] = useState<'next' | 'prev'>('next');

  function navigate(newIndex: number) {
    if (newIndex < 0 || newIndex >= PHOTOS.length) return;
    setDir(newIndex > current ? 'next' : 'prev');
    setCurrent(newIndex);
  }

  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') navigate(current + 1);
      if (e.key === 'ArrowLeft') navigate(current - 1);
    };
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, [current]);

  const photo = PHOTOS[current];
  const animClass = dir === 'next' ? styles.next : styles.prev;

  return (
    <section id="gallery" className={`section ${styles.gallery}`} aria-labelledby="gallery-heading">
      <div className="container">
        <SectionLabel number="06" text="ГАЛЕРЕЯ" />
        <div className={styles.yearRow} aria-live="polite">
          <span className={styles.year}>{photo.year}</span>
          <span className={styles.counter}>{current + 1} / {PHOTOS.length}</span>
        </div>

        <div className={styles.viewer}>
          <button
            className={styles.navBtn}
            onClick={() => navigate(current - 1)}
            disabled={current === 0}
            aria-label="Предыдущее фото"
          >
            ←
          </button>

          <div className={styles.frame}>
            <img
              key={current}
              src={`${base}photos/${photo.file}`}
              alt={`Встреча литературного кружка, ${photo.year} год`}
              className={`${styles.photo} ${animClass}`}
            />
          </div>

          <button
            className={styles.navBtn}
            onClick={() => navigate(current + 1)}
            disabled={current === PHOTOS.length - 1}
            aria-label="Следующее фото"
          >
            →
          </button>
        </div>

        <div className={styles.timeline} role="tablist" aria-label="Хронология фотографий">
          {PHOTOS.map((p, i) => (
            <button
              key={p.file}
              role="tab"
              aria-selected={i === current}
              aria-label={`${p.year} год`}
              className={`${styles.dot} ${i === current ? styles.dotActive : ''}`}
              onClick={() => navigate(i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
