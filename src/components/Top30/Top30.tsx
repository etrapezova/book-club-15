import { useState, useMemo } from 'react';
import type { Book, PersonRating } from '../../types/data';
import { SectionLabel } from '../shared/SectionLabel';
import { ratingCountByBook, genreBreakdown } from '../../utils/analytics';
import styles from './Top30.module.css';

interface Props {
  books: Book[];
  ratings: PersonRating[];
}

const PAGE_SIZE = 15;
const FILTER_VISIBLE = 5;

const EPOCHS = [
  { value: 'pre1900',   label: 'До 1900' },
  { value: '1900-1929', label: '1900–1929' },
  { value: '1930-1969', label: '1930–1969' },
  { value: '1970-1989', label: '1970–1989' },
  { value: '1990-2009', label: '1990–2009' },
  { value: '2010+',     label: '2010–2025' },
] as const;

type EpochValue = (typeof EPOCHS)[number]['value'];

function getEpoch(yearPublished: number): EpochValue | '' {
  if (yearPublished <= 0) return '';
  if (yearPublished < 1900) return 'pre1900';
  if (yearPublished < 1930) return '1900-1929';
  if (yearPublished < 1970) return '1930-1969';
  if (yearPublished < 1990) return '1970-1989';
  if (yearPublished < 2010) return '1990-2009';
  return '2010+';
}

function PersonIcon() {
  return (
    <svg
      width="9"
      height="9"
      viewBox="0 0 9 9"
      fill="currentColor"
      aria-hidden="true"
      className={styles.personIcon}
    >
      <circle cx="4.5" cy="2.5" r="2" />
      <path d="M0.5 9c0-2.2 1.8-4 4-4s4 1.8 4 4" />
    </svg>
  );
}

export function Top30({ books, ratings }: Props) {
  const [countryFilter, setCountryFilter] = useState('');
  const [genreFilter, setGenreFilter] = useState('');
  const [epochFilter, setEpochFilter] = useState<EpochValue | ''>('');
  const [ratingFilter, setRatingFilter] = useState('');
  const [participantFilter, setParticipantFilter] = useState('');
  const [page, setPage] = useState(1);
  const [countryExpanded, setCountryExpanded] = useState(false);
  const [genreExpanded, setGenreExpanded] = useState(false);

  const ratingMap = useMemo(() => ratingCountByBook(ratings), [ratings]);

  // Per-book individual ratings, sorted by score desc
  const bookRatingsMap = useMemo(() => {
    const map = new Map<string, { name: string; rating: number }[]>();
    for (const r of ratings) {
      if (r.ratingFinal > 0) {
        if (!map.has(r.bookId)) map.set(r.bookId, []);
        map.get(r.bookId)!.push({ name: r.name, rating: r.ratingFinal });
      }
    }
    for (const arr of map.values()) {
      arr.sort((a, b) => b.rating - a.rating);
    }
    return map;
  }, [ratings]);

  // Books rated by each participant (for participant filter)
  const participantBooksMap = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const r of ratings) {
      if (r.ratingFinal > 0) {
        if (!map.has(r.name)) map.set(r.name, new Set());
        map.get(r.name)!.add(r.bookId);
      }
    }
    return map;
  }, [ratings]);

  // All rated books sorted by rating desc
  const allRated = useMemo(
    () =>
      [...books]
        .filter(b => b.ratingTotal > 0)
        .sort((a, b) => b.ratingTotal - a.ratingTotal),
    [books],
  );

  // Unique countries sorted by frequency desc
  const countries = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const b of allRated) {
      if (b.country) counts[b.country] = (counts[b.country] ?? 0) + 1;
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([c]) => c);
  }, [allRated]);

  // Unique genres sorted by count desc (most popular first)
  const genres = useMemo(
    () => genreBreakdown(allRated).map(g => g.genre),
    [allRated],
  );

  // Participants sorted by number of books rated desc
  const participants = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const r of ratings) {
      if (r.ratingFinal > 0) counts[r.name] = (counts[r.name] ?? 0) + 1;
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([name]) => name);
  }, [ratings]);

  // Filtered list
  const filtered = useMemo(() => {
    return allRated.filter(b => {
      if (countryFilter && b.country !== countryFilter) return false;
      if (genreFilter && b.genre !== genreFilter) return false;
      if (epochFilter && getEpoch(b.yearPublished) !== epochFilter) return false;
      if (ratingFilter) {
        const r = b.ratingTotal;
        if (ratingFilter === 'under5' && r >= 5) return false;
        if (ratingFilter === '5-6'   && (r < 5 || r >= 6)) return false;
        if (ratingFilter === '6-7'   && (r < 6 || r >= 7)) return false;
        if (ratingFilter === '7-8'   && (r < 7 || r >= 8)) return false;
        if (ratingFilter === '8-9'   && (r < 8 || r >= 9)) return false;
        if (ratingFilter === '9-10'  && r < 9) return false;
      }
      if (participantFilter) {
        const bookSet = participantBooksMap.get(participantFilter);
        if (!bookSet?.has(b.bookId)) return false;
      }
      return true;
    });
  }, [allRated, countryFilter, genreFilter, epochFilter, ratingFilter, participantFilter, participantBooksMap]);

  const pageCount = Math.ceil(filtered.length / PAGE_SIZE);
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function handleCountry(c: string) { setCountryFilter(v => v === c ? '' : c); setPage(1); }
  function handleGenre(g: string) { setGenreFilter(v => v === g ? '' : g); setPage(1); }
  function handleEpoch(e: EpochValue | '') { setEpochFilter(v => v === e ? '' : e); setPage(1); }
  function handleRating(r: string) { setRatingFilter(v => v === r ? '' : r); setPage(1); }
  function handleParticipant(p: string) { setParticipantFilter(v => v === p ? '' : p); setPage(1); }

  const noFilters = !countryFilter && !genreFilter && !epochFilter && !ratingFilter && !participantFilter;

  const visibleCountries = countryExpanded ? countries : countries.slice(0, FILTER_VISIBLE);
  const hiddenCountriesCount = countries.length - FILTER_VISIBLE;
  const visibleGenres = genreExpanded ? genres : genres.slice(0, FILTER_VISIBLE);
  const hiddenGenresCount = genres.length - FILTER_VISIBLE;

  return (
    <section id="top30" className={`section ${styles.top30}`} aria-labelledby="top30-heading">
      <div className="container">
        <SectionLabel number="03" text="Топ-15" />
        <h2 id="top30-heading" className={styles.title}>
          Топ-15 книг
        </h2>

        {/* Filters */}
        <div className={styles.filters}>

          {/* Country */}
          <div className={styles.filterRow}>
            <span className={styles.filterLabel}>Страна</span>
            <button
              className={`${styles.pill} ${countryFilter === '' ? styles.pillActive : ''}`}
              onClick={() => handleCountry('')}
            >
              Все
            </button>
            {visibleCountries.map(c => (
              <button
                key={c}
                className={`${styles.pill} ${countryFilter === c ? styles.pillActive : ''}`}
                onClick={() => handleCountry(c)}
              >
                {c}
              </button>
            ))}
            {!countryExpanded && hiddenCountriesCount > 0 && (
              <button className={styles.expandBtn} onClick={() => setCountryExpanded(true)}>
                +{hiddenCountriesCount}
              </button>
            )}
            {countryExpanded && (
              <button className={styles.expandBtn} onClick={() => setCountryExpanded(false)}>−</button>
            )}
          </div>

          {/* Genre */}
          <div className={styles.filterRow}>
            <span className={styles.filterLabel}>Жанр</span>
            <button
              className={`${styles.pill} ${genreFilter === '' ? styles.pillActive : ''}`}
              onClick={() => handleGenre('')}
            >
              Все
            </button>
            {visibleGenres.map(g => (
              <button
                key={g}
                className={`${styles.pill} ${genreFilter === g ? styles.pillActive : ''}`}
                onClick={() => handleGenre(g)}
              >
                {g}
              </button>
            ))}
            {!genreExpanded && hiddenGenresCount > 0 && (
              <button className={styles.expandBtn} onClick={() => setGenreExpanded(true)}>
                +{hiddenGenresCount}
              </button>
            )}
            {genreExpanded && (
              <button className={styles.expandBtn} onClick={() => setGenreExpanded(false)}>−</button>
            )}
          </div>

          {/* Epoch */}
          <div className={styles.filterRow}>
            <span className={styles.filterLabel}>Эпоха</span>
            <button
              className={`${styles.pill} ${epochFilter === '' ? styles.pillActive : ''}`}
              onClick={() => handleEpoch('')}
            >
              Все
            </button>
            {EPOCHS.map(e => (
              <button
                key={e.value}
                className={`${styles.pill} ${epochFilter === e.value ? styles.pillActive : ''}`}
                onClick={() => handleEpoch(e.value)}
              >
                {e.label}
              </button>
            ))}
          </div>

          {/* Rating */}
          <div className={styles.filterRow}>
            <span className={styles.filterLabel}>Рейтинг</span>
            <button
              className={`${styles.pill} ${ratingFilter === '' ? styles.pillActive : ''}`}
              onClick={() => handleRating('')}
            >
              Все
            </button>
            {[
              { value: 'under5', label: 'до 5' },
              { value: '5-6',    label: '5–6' },
              { value: '6-7',    label: '6–7' },
              { value: '7-8',    label: '7–8' },
              { value: '8-9',    label: '8–9' },
              { value: '9-10',   label: '9–10' },
            ].map(r => (
              <button
                key={r.value}
                className={`${styles.pill} ${ratingFilter === r.value ? styles.pillActive : ''}`}
                onClick={() => handleRating(r.value)}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Participant */}
          <div className={styles.filterRow}>
            <span className={styles.filterLabel}>Участница</span>
            <button
              className={`${styles.pill} ${participantFilter === '' ? styles.pillActive : ''}`}
              onClick={() => handleParticipant('')}
            >
              Все
            </button>
            {participants.map(p => (
              <button
                key={p}
                className={`${styles.pill} ${participantFilter === p ? styles.pillActive : ''}`}
                onClick={() => handleParticipant(p)}
              >
                {p}
              </button>
            ))}
          </div>

        </div>

        {/* Result count */}
        <p className={styles.resultCount}>
          {noFilters
            ? `${allRated.length} книг, по рейтингу`
            : `${filtered.length} из ${allRated.length} книг`}
        </p>

        {/* List */}
        <ul className={styles.list}>
          {visible.map((book, i) => {
            const globalRank = (page - 1) * PAGE_SIZE + i + 1;
            const count = ratingMap.get(book.bookId) ?? 0;
            const bookRatings = bookRatingsMap.get(book.bookId) ?? [];
            const mad = bookRatings.length > 1
              ? bookRatings.reduce((s, r) => s + Math.abs(r.rating - book.ratingTotal), 0) / bookRatings.length
              : 0;
            return (
              <li key={book.bookId} className={styles.item}>
                <span
                  className={`${styles.rank} ${globalRank <= 3 && noFilters ? styles.rankTop : ''}`}
                >
                  {String(globalRank).padStart(2, '0')}
                </span>

                <div className={styles.main}>
                  <span className={styles.bookTitle}>{book.title}</span>
                  <span className={styles.separator} aria-hidden="true">·</span>
                  <span className={styles.author}>{book.author}</span>
                </div>

                <span className={styles.country}>{book.country}</span>

                <div className={styles.ratingCountWrap}>
                  <span className={styles.ratingCount}>
                    <PersonIcon />
                    {count}
                  </span>
                  {bookRatings.length > 0 && (
                    <div className={styles.tooltip} role="tooltip">
                      {bookRatings.map(r => (
                        <div key={r.name} className={styles.tooltipRow}>
                          <span className={styles.tooltipName}>{r.name}</span>
                          <span className={styles.tooltipRating}>{Math.round(r.rating)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className={styles.ratingWrap}>
                  <span className={styles.rating}>{book.ratingTotal.toFixed(1)}</span>
                  {mad > 0 && (
                    <div className={styles.ratingTooltip} role="tooltip">
                      <span className={styles.tooltipName}>разброс</span>
                      <span className={styles.tooltipRating}>±{mad.toFixed(1)}</span>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>

        {/* Pagination */}
        {pageCount > 1 && (
          <div className={styles.pagination}>
            <button
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
              aria-label="Предыдущая страница"
            >
              ←
            </button>
            <span>
              {page} / {pageCount}
            </span>
            <button
              disabled={page === pageCount}
              onClick={() => setPage(p => p + 1)}
              aria-label="Следующая страница"
            >
              →
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
