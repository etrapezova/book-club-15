import { useEffect, useMemo, useRef, useState } from 'react';
import type { PersonStats } from '../../types/data';
import type { JournalEntry, JournalYear } from '../../utils/analytics';
import styles from './ParticipantJournal.module.css';

interface Props {
  person: PersonStats;
  journal: JournalYear[];
  onClose: () => void;
}

function pluralBooks(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 19) return `${n} книг`;
  if (mod10 === 1) return `${n} книга`;
  if (mod10 >= 2 && mod10 <= 4) return `${n} книги`;
  return `${n} книг`;
}

type SortField = 'year' | 'rating';
type SortDir = 'asc' | 'desc';

function getEpoch(yearPublished: number): string {
  if (yearPublished <= 0) return '';
  if (yearPublished < 1900) return 'XIX век';
  if (yearPublished < 1950) return '1900–1950';
  if (yearPublished < 2000) return '1950–2000';
  return 'XXI век';
}

function fmt(n: number): string {
  return n % 1 === 0 ? String(Math.round(n)) : n.toFixed(1);
}

const EPOCH_ORDER = ['XIX век', '1900–1950', '1950–2000', 'XXI век'];

export function ParticipantJournal({ person, journal, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [sortField, setSortField] = useState<SortField>('year');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [search, setSearch] = useState('');
  const [filterGenre, setFilterGenre] = useState('');
  const [filterCountry, setFilterCountry] = useState('');
  const [filterEpoch, setFilterEpoch] = useState('');
  const [filterClassic, setFilterClassic] = useState<'' | 'классика' | 'современная'>('');

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  function handleBackdropClick(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target === dialogRef.current) onClose();
  }

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDir(d => (d === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  }

  const allEntries = useMemo(() => journal.flatMap(y => y.entries), [journal]);

  const genres = useMemo(
    () =>
      [...new Set(allEntries.map(e => e.genre).filter(Boolean))].sort((a, b) =>
        a.localeCompare(b, 'ru'),
      ),
    [allEntries],
  );

  const countries = useMemo(
    () =>
      [...new Set(allEntries.map(e => e.country).filter(Boolean))].sort((a, b) =>
        a.localeCompare(b, 'ru'),
      ),
    [allEntries],
  );

  const epochs = useMemo(() => {
    const present = new Set(allEntries.map(e => getEpoch(e.yearPublished)).filter(Boolean));
    return EPOCH_ORDER.filter(ep => present.has(ep));
  }, [allEntries]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return allEntries.filter(e => {
      if (q && !e.title.toLowerCase().includes(q) && !e.author.toLowerCase().includes(q))
        return false;
      if (filterGenre && e.genre !== filterGenre) return false;
      if (filterCountry && e.country !== filterCountry) return false;
      if (filterEpoch && getEpoch(e.yearPublished) !== filterEpoch) return false;
      if (filterClassic === 'классика' && !e.isClassic) return false;
      if (filterClassic === 'современная' && e.isClassic) return false;
      return true;
    });
  }, [allEntries, search, filterGenre, filterCountry, filterEpoch, filterClassic]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const cmp =
        sortField === 'year' ? a.yearRead - b.yearRead : a.personalRating - b.personalRating;
      return sortDir === 'desc' ? -cmp : cmp;
    });
  }, [filtered, sortField, sortDir]);

  const filteredStats = useMemo(() => {
    const count = sorted.length;
    const avg = count > 0 ? sorted.reduce((s, e) => s + e.personalRating, 0) / count : 0;
    return { count, avg };
  }, [sorted]);

  const groupedByYear = useMemo(() => {
    if (sortField !== 'year') return null;
    const map: Record<number, JournalEntry[]> = {};
    for (const e of sorted) {
      if (!map[e.yearRead]) map[e.yearRead] = [];
      map[e.yearRead].push(e);
    }
    const years = [...new Set(sorted.map(e => e.yearRead))];
    return years.map(year => ({ year, entries: map[year] }));
  }, [sorted, sortField]);

  function dirLabel(field: SortField) {
    if (sortField !== field) return '';
    return sortDir === 'desc' ? ' ↓' : ' ↑';
  }

  const hasFilters = search || filterGenre || filterCountry || filterEpoch || filterClassic;

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      onClick={handleBackdropClick}
      onClose={onClose}
    >
      <div className={styles.inner}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <p className={styles.name}>{person.name}</p>
            <p className={styles.meta}>
              <span className={styles.metaNum}>{filteredStats.count}</span>
              {filteredStats.count !== allEntries.length && (
                <span> / {allEntries.length}</span>
              )}{' '}
              {pluralBooks(filteredStats.count).replace(/^\d+\s/, '')} · средняя{' '}
              <span className={styles.metaNum}>{fmt(filteredStats.avg)}</span>
            </p>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Закрыть">
            ×
          </button>
        </div>

        {/* Controls row 1: search + selects */}
        <div className={styles.controls}>
          <input
            className={styles.search}
            type="text"
            placeholder="поиск по книге или автору"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select
            className={styles.select}
            value={filterGenre}
            onChange={e => setFilterGenre(e.target.value)}
          >
            <option value="">жанр</option>
            {genres.map(g => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          <select
            className={styles.select}
            value={filterCountry}
            onChange={e => setFilterCountry(e.target.value)}
          >
            <option value="">страна</option>
            {countries.map(c => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Controls row 2: epoch + classic + sort + count */}
        <div className={styles.controls2}>
          <div className={styles.pills}>
            {epochs.map(ep => (
              <button
                key={ep}
                className={`${styles.pill} ${filterEpoch === ep ? styles.pillActive : ''}`}
                onClick={() => setFilterEpoch(filterEpoch === ep ? '' : ep)}
              >
                {ep}
              </button>
            ))}
            {(['классика', 'современная'] as const).map(v => (
              <button
                key={v}
                className={`${styles.pill} ${filterClassic === v ? styles.pillActive : ''}`}
                onClick={() => setFilterClassic(filterClassic === v ? '' : v)}
              >
                {v}
              </button>
            ))}
            {hasFilters && (
              <button
                className={styles.resetBtn}
                onClick={() => {
                  setSearch('');
                  setFilterGenre('');
                  setFilterCountry('');
                  setFilterEpoch('');
                  setFilterClassic('');
                }}
              >
                сбросить
              </button>
            )}
          </div>

          <div className={styles.spacer} />

          <div className={styles.sortGroup}>
            <span className={styles.sortLabel}>сорт:</span>
            <button
              className={`${styles.sortBtn} ${sortField === 'year' ? styles.sortBtnActive : ''}`}
              onClick={() => toggleSort('year')}
            >
              год{dirLabel('year')}
            </button>
            <button
              className={`${styles.sortBtn} ${sortField === 'rating' ? styles.sortBtnActive : ''}`}
              onClick={() => toggleSort('rating')}
            >
              оценка{dirLabel('rating')}
            </button>
          </div>

          <span className={styles.count}>
            {sorted.length !== allEntries.length
              ? `${sorted.length} / ${allEntries.length}`
              : sorted.length}
          </span>
        </div>

        {/* Book list */}
        <div className={styles.listWrap}>
          {sorted.length === 0 ? (
            <p className={styles.empty}>Нет книг по выбранным фильтрам</p>
          ) : groupedByYear ? (
            groupedByYear.map(({ year, entries }) => (
              <div key={year} className={styles.yearGroup}>
                <p className={styles.yearLabel}>{year}</p>
                <BookRows entries={entries} showReadYear={false} />
              </div>
            ))
          ) : (
            <table className={styles.table}>
              <tbody>
                {sorted.map(e => (
                  <BookRow key={`${e.yearRead}-${e.title}`} e={e} showReadYear />
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </dialog>
  );
}

function BookRows({ entries, showReadYear }: { entries: JournalEntry[]; showReadYear: boolean }) {
  return (
    <table className={styles.table}>
      <tbody>
        {entries.map(e => (
          <BookRow key={`${e.yearRead}-${e.title}`} e={e} showReadYear={showReadYear} />
        ))}
      </tbody>
    </table>
  );
}

function BookRow({ e, showReadYear }: { e: JournalEntry; showReadYear: boolean }) {
  return (
    <tr className={styles.row}>
      {showReadYear && <td className={styles.cellYear}>{e.yearRead}</td>}
      <td className={styles.cellTitle}>«{e.title}»</td>
      <td className={styles.cellAuthor}>{e.author}</td>
      <td className={styles.cellMeta}>
        {[e.country, e.yearPublished > 0 ? e.yearPublished : null].filter(Boolean).join(' · ')}
      </td>
      <td className={styles.cellRating}>
        <span className={styles.personal}>{fmt(e.personalRating)}</span>
      </td>
      <td className={styles.cellGroup}>гр: {e.groupRating > 0 ? fmt(e.groupRating) : '—'}</td>
    </tr>
  );
}
