import { useMemo, useState } from 'react';
import type { Book, PersonRating } from '../../types/data';
import { recentHeatmap } from '../../utils/analytics';
import { SectionLabel } from '../shared/SectionLabel';
import styles from './Recent.module.css';

interface Props {
  books: Book[];
  ratings: PersonRating[];
}

function cellColor(score: number): string {
  if (score < 5)  return 'rgba(0,163,255,0.12)';
  if (score < 7)  return 'rgba(0,163,255,0.28)';
  if (score < 8.5) return 'rgba(0,163,255,0.55)';
  return 'rgba(0,163,255,0.90)';
}

export function Recent({ books, ratings }: Props) {
  const heatmaps = useMemo(() => recentHeatmap(books, ratings), [books, ratings]);
  const activeYears = useMemo(() => heatmaps.filter(h => h.books.length > 0), [heatmaps]);

  const [yearIdx, setYearIdx] = useState(() => Math.max(0, activeYears.length - 1));

  if (!activeYears.length) return null;

  const { year, participants, books: hBooks } = activeYears[yearIdx];
  const canPrev = yearIdx > 0;
  const canNext = yearIdx < activeYears.length - 1;

  // Средний рейтинг каждой участницы по книгам текущего года
  const pAvgs: Record<string, number> = {};
  for (const p of participants) {
    const scores = hBooks.map(b => b.ratings[p] ?? 0).filter(s => s > 0);
    pAvgs[p] = scores.length ? scores.reduce((a, s) => a + s, 0) / scores.length : 0;
  }

  // Общий средний по всем индивидуальным оценкам года
  const allScores = participants.flatMap(p =>
    hBooks.map(b => b.ratings[p] ?? 0).filter(s => s > 0)
  );
  const overallAvg = allScores.length
    ? allScores.reduce((a, s) => a + s, 0) / allScores.length
    : 0;

  return (
    <section id="recent" className={`section ${styles.recent}`} aria-labelledby="recent-heading">
      <div className="container">
        <SectionLabel number="04" text="все годы" />
        <h2 id="recent-heading" className={styles.title}>
          Рейтинги по годам
        </h2>
        <p className={styles.intro}>
          Рейтинги и оценки участниц по каждому году — выберите год для просмотра.
        </p>

        <div className={styles.yearBlock}>
          {/* ---- Свитчер года ---- */}
          <div className={styles.yearSwitcher}>
            {canPrev && (
              <button
                className={styles.yearAdjBtn}
                onClick={() => setYearIdx(i => i - 1)}
                aria-label="Предыдущий год"
              >
                ← {activeYears[yearIdx - 1].year}
              </button>
            )}
            <span className={styles.yearNum}>{year}</span>
            {canNext && (
              <button
                className={styles.yearAdjBtn}
                onClick={() => setYearIdx(i => i + 1)}
                aria-label="Следующий год"
              >
                {activeYears[yearIdx + 1].year} →
              </button>
            )}
          </div>

          {/* ---- Таблица ---- */}
          <div className={styles.tableWrap}>
            <table className={styles.heatmap}>
              <thead>
                <tr>
                  <th className={styles.colRank}>#</th>
                  <th className={styles.colBook}>Книга</th>
                  {participants.map(p => (
                    <th key={p} className={styles.colP}>
                      <span>{p}</span>
                    </th>
                  ))}
                  <th className={styles.colRating}><span>Рейтинг</span></th>
                </tr>
              </thead>
              <tbody>
                {hBooks.map((book, i) => (
                  <tr key={book.bookId}>
                    <td className={styles.rank}>{i + 1}</td>
                    <td className={styles.bookCell}>
                      <span className={styles.bookTitle}>«{book.title}»</span>
                      <span className={styles.bookSep}> · </span>
                      <span className={styles.bookAuthor}>{book.author}</span>
                      {book.country && (
                        <>
                          <span className={styles.bookSep}> · </span>
                          <span className={styles.bookCountry}>{book.country}</span>
                        </>
                      )}
                    </td>
                    {participants.map(p => {
                      const score = book.ratings[p] ?? 0;
                      const empty = score <= 0;
                      return (
                        <td
                          key={p}
                          className={`${styles.cell}${empty ? ` ${styles.cellEmpty}` : ''}`}
                          style={empty ? undefined : { backgroundColor: cellColor(score) }}
                          aria-label={empty ? `${p}: не оценила` : `${p}: ${score}`}
                        >
                          {empty
                            ? <span className={styles.cellEmptyMark}>—</span>
                            : <span style={{ color: score >= 8.5 ? '#fff' : 'var(--ink)' }}>{score}</span>
                          }
                        </td>
                      );
                    })}
                    <td
                      className={styles.ratingCell}
                      style={{ backgroundColor: cellColor(book.ratingTotal) }}
                    >
                      <span style={{ color: book.ratingTotal >= 8.5 ? '#fff' : 'var(--ink)' }}>
                        {book.ratingTotal > 0 ? book.ratingTotal.toFixed(1) : '—'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className={styles.tfootRow}>
                  <td className={styles.rank} />
                  <td className={styles.bookCell}>
                    <span className={styles.bookTitle}>Средний рейтинг</span>
                  </td>
                  {participants.map(p => {
                    const avg = pAvgs[p];
                    const empty = avg <= 0;
                    return (
                      <td
                        key={p}
                        className={`${styles.cell}${empty ? ` ${styles.cellEmpty}` : ''}`}
                        style={empty ? undefined : { backgroundColor: cellColor(avg) }}
                        aria-label={`${p}: средний ${avg.toFixed(1)}`}
                      >
                        {empty
                          ? <span className={styles.cellEmptyMark}>—</span>
                          : <span style={{ color: avg >= 8.5 ? '#fff' : 'var(--ink)' }}>{avg.toFixed(1)}</span>
                        }
                      </td>
                    );
                  })}
                  <td
                    className={styles.ratingCell}
                    style={overallAvg > 0 ? { backgroundColor: cellColor(overallAvg) } : undefined}
                  >
                    {overallAvg > 0 && (
                      <span style={{ color: overallAvg >= 8.5 ? '#fff' : 'var(--ink)' }}>
                        {overallAvg.toFixed(1)}
                      </span>
                    )}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* ---- Легенда ---- */}
          <div className={styles.legend} aria-label="Легенда рейтинга">
            <span className={styles.legendLabel}>Рейтинг:</span>
            <span className={styles.legendItem}>
              <span className={styles.legendSwatch} style={{ backgroundColor: 'rgba(0,163,255,0.12)' }} />
              1–4
            </span>
            <span className={styles.legendItem}>
              <span className={styles.legendSwatch} style={{ backgroundColor: 'rgba(0,163,255,0.28)' }} />
              5–6
            </span>
            <span className={styles.legendItem}>
              <span className={styles.legendSwatch} style={{ backgroundColor: 'rgba(0,163,255,0.55)' }} />
              7–8
            </span>
            <span className={styles.legendItem}>
              <span className={styles.legendSwatch} style={{ backgroundColor: 'rgba(0,163,255,0.90)' }} />
              9–10
            </span>
            <span className={styles.legendItem}>
              <span className={styles.legendSwatch} style={{ backgroundColor: 'rgba(0,0,0,0.025)', border: '1px solid var(--hair)' }} />
              не читала
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
