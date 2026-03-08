import { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList,
} from 'recharts';
import type { TooltipProps } from 'recharts';
import type { Book, PersonRating, YearlyDataFull } from '../../types/data';
import { SectionLabel } from '../shared/SectionLabel';
import {
  classicSharePerYear,
  genreBreakdownWithRating,
  avgRatingByCountry,
  topCountries,
  booksByEpoch,
  pagesBucketStats,
  booksByConsensus,
  coreRatingsStats,
  booksRatedByAllCore,
  countryDataFull,
} from '../../utils/analytics';
import styles from './Analytics.module.css';

interface Props {
  books: Book[];
  ratings: PersonRating[];
}

// ── SVG Icons ──

function IconHourglass() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M5 2h10M5 18h10M6 2v4l4 4-4 4v4M14 2v4l-4 4 4 4v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function IconLayers() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M2 7l8-4 8 4-8 4-8-4z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M2 12l8 4 8-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M2 9.5l8 4 8-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

function IconFlag() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M5 2v16M5 2h10l-2 5h2l-2 5H5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function IconDiverge() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M10 10H4M4 10L6.5 7.5M4 10L6.5 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M10 10H16M16 10L13.5 7.5M16 10L13.5 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function IconTrendUp() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M2 14l5-5 4 3 7-8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M13 4h5v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function IconBooks() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="2" y="4" width="4" height="13" rx="0.5" stroke="currentColor" strokeWidth="1.5"/>
      <rect x="8" y="3" width="5" height="14" rx="0.5" stroke="currentColor" strokeWidth="1.5"/>
      <path d="M15 5l2.5 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

function IconClassic() {
  return (
    <svg width="11" height="13" viewBox="0 0 11 13" fill="none" aria-hidden="true">
      <path d="M9.5 1C9.5 1 10.5 4 7.5 7.5C6 9.2 3.5 10.8 2 12" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M9.5 1C8 2.5 5 6 2 12" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
      <path d="M2 12L1.5 13.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round"/>
    </svg>
  );
}

// ── Timeline Tooltip ──

function TimelineTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  const entry = payload[0].payload as YearlyDataFull;
  const ratedBooks = entry.books.filter(b => b.ratingTotal > 0);
  const maxRating = ratedBooks.length ? Math.max(...ratedBooks.map(b => b.ratingTotal)) : -1;
  const minRating = ratedBooks.length >= 2 ? Math.min(...ratedBooks.map(b => b.ratingTotal)) : -1;
  const hasRange = maxRating !== minRating && minRating > 0;
  return (
    <div className={styles.tooltip}>
      <div className={styles.tooltipHeader}>
        <span className={styles.tooltipYear}>{label}</span>
        <span className={styles.tooltipMeta}>
          <span>{entry.count} книг</span>
          {entry.avgRating > 0 && (
            <>
              <span className={styles.tooltipMetaDot}>·</span>
              <span>★ {entry.avgRating.toFixed(1)}</span>
            </>
          )}
          {entry.classicPct > 0 && (
            <>
              <span className={styles.tooltipMetaDot}>·</span>
              <span className={styles.tooltipMetaClassic}>
                <IconClassic />{entry.classicPct}% классики
              </span>
            </>
          )}
        </span>
      </div>
      <ul className={styles.tooltipBooks}>
        {entry.books.map(b => (
          <li key={b.bookId} className={styles.tooltipBook}>
            <span className={styles.tooltipBookMain}>
              <span className={styles.tooltipClassicSlot}>
                {b.isClassic && <IconClassic />}
              </span>
              <span className={styles.tooltipBookInfo}>
                «{b.title}»{' '}
                <span className={styles.tooltipBookAuthor}>{b.author}</span>
              </span>
            </span>
            <span className={styles.tooltipBookRating}>
              {b.ratingTotal > 0 ? b.ratingTotal.toFixed(1) : ''}
            </span>
            <span className={styles.tooltipBookIconCell}>
              {b.ratingTotal === maxRating && <span className={styles.tooltipBookIcon}>▲</span>}
              {hasRange && b.ratingTotal === minRating && <span className={styles.tooltipBookIcon}>▼</span>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ── Country Tooltip ──

type CountryEntry = { country: string; count: number; avgRating: number; classicPct: number; books: Book[] };

function CountryTooltip({ active, payload }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  const entry = payload[0].payload as CountryEntry;
  const topBooks = [...entry.books]
    .filter(b => b.ratingTotal > 0)
    .sort((a, b) => b.ratingTotal - a.ratingTotal)
    .slice(0, 8);
  const totalRated = entry.books.filter(b => b.ratingTotal > 0).length;
  return (
    <div className={styles.tooltip}>
      <div className={styles.tooltipHeader}>
        <span className={styles.tooltipYear}>{entry.country}</span>
        <span className={styles.tooltipMeta}>
          <span>{entry.count} книг</span>
          {entry.avgRating > 0 && (
            <>
              <span className={styles.tooltipMetaDot}>·</span>
              <span>★ {entry.avgRating.toFixed(1)}</span>
            </>
          )}
          {entry.classicPct > 0 && (
            <>
              <span className={styles.tooltipMetaDot}>·</span>
              <span className={styles.tooltipMetaClassic}>
                <IconClassic />{entry.classicPct}% классики
              </span>
            </>
          )}
        </span>
      </div>
      <ul className={styles.tooltipBooks}>
        {topBooks.map(b => (
          <li key={b.bookId} className={styles.tooltipBook}>
            <span className={styles.tooltipBookMain}>
              <span className={styles.tooltipClassicSlot}>
                {b.isClassic && <IconClassic />}
              </span>
              <span className={styles.tooltipBookInfo}>
                «{b.title}»{' '}
                <span className={styles.tooltipBookAuthor}>{b.author}</span>
              </span>
            </span>
            <span className={styles.tooltipBookRating}>
              {b.ratingTotal.toFixed(1)}
            </span>
          </li>
        ))}
        {totalRated > 8 && (
          <li className={styles.tooltipMoreNote}>+ ещё {totalRated - 8} книг</li>
        )}
      </ul>
    </div>
  );
}

// ── InsightBlock ──

interface InsightBlockProps {
  index: number;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  teaser: string;
  teaserLabel?: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

function InsightBlock({
  icon, title, subtitle, isOpen, onToggle, children,
}: InsightBlockProps) {
  return (
    <div className={`${styles.insightCard} ${isOpen ? styles.insightCardOpen : ''}`}>
      <button className={styles.insightTrigger} onClick={onToggle} aria-expanded={isOpen}>
        <span className={styles.insightIcon}>{icon}</span>
        <span className={styles.insightTitleBlock}>
          <span className={styles.insightTitle}>{title}</span>
          <span className={styles.insightSubtitle}>{subtitle}</span>
        </span>
        <span className={styles.insightToggleIcon} aria-hidden="true">
          {isOpen ? '−' : '+'}
        </span>
      </button>
      {isOpen && (
        <div className={styles.insightBody}>
          {children}
        </div>
      )}
    </div>
  );
}

// ── Rating Dot Plot ──

function RatingDotPlot({ books }: { books: Book[] }) {
  const [hovered, setHovered] = useState<Book | null>(null);

  const W = 800;
  const DOT = 5;
  const GAP = 2;
  const STEP = DOT + GAP;
  const PAD_L = 8;
  const PAD_R = 8;
  const AXIS_H = 20;
  const xMin = 1.8;
  const xMax = 10.2;
  const plotW = W - PAD_L - PAD_R;
  const xScale = (r: number) => PAD_L + ((r - xMin) / (xMax - xMin)) * plotW;

  // Group books by rating value (already 1 decimal place)
  const groups = new Map<number, Book[]>();
  for (const b of books) {
    const key = Math.round(b.ratingTotal * 10) / 10;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(b);
  }

  const maxStack = Math.max(...Array.from(groups.values()).map(g => g.length), 1);
  const SVG_H = maxStack * STEP + AXIS_H + 4;

  // Build dot positions
  const dots: { book: Book; cx: number; cy: number }[] = [];
  groups.forEach((bks, rating) => {
    const cx = xScale(rating);
    bks.forEach((b, i) => {
      const cy = SVG_H - AXIS_H - 4 - i * STEP;
      dots.push({ book: b, cx, cy });
    });
  });

  const ticks = [2, 3, 4, 5, 6, 7, 8, 9, 10];

  return (
    <div className={styles.dotPlot}>
      <svg
        viewBox={`0 0 ${W} ${SVG_H}`}
        width="100%"
        style={{ display: 'block', overflow: 'visible' }}
        aria-label="Dot plot рейтингов книг"
      >
        {/* Tick lines */}
        {ticks.map(t => (
          <line
            key={t}
            x1={xScale(t)} y1={0}
            x2={xScale(t)} y2={SVG_H - AXIS_H}
            stroke="var(--hair)"
            strokeWidth="1"
          />
        ))}
        {/* Dots */}
        {dots.map(({ book: b, cx, cy }) => (
          <rect
            key={b.bookId}
            x={cx - DOT / 2}
            y={cy - DOT / 2}
            width={DOT}
            height={DOT}
            fill={hovered?.bookId === b.bookId ? 'var(--accent)' : 'var(--ink)'}
            onMouseEnter={() => setHovered(b)}
            onMouseLeave={() => setHovered(null)}
            style={{ cursor: 'default' }}
          />
        ))}
        {/* Axis ticks */}
        {ticks.map(t => (
          <text
            key={t}
            x={xScale(t)}
            y={SVG_H - 4}
            textAnchor="middle"
            fontFamily="var(--font-mono)"
            fontSize={10}
            fill="var(--ink2)"
          >
            {t}
          </text>
        ))}
      </svg>
      <div className={styles.dotPlotInfo}>
        {hovered
          ? `«${hovered.title}» · ${hovered.author} · ${hovered.ratingTotal.toFixed(1)}`
          : '\u00a0'}
      </div>
    </div>
  );
}

// ── Main Component ──

export function Analytics({ books, ratings }: Props) {
  const [viewMode, setViewMode] = useState<'years' | 'countries'>('years');
  const [chartMode, setChartMode] = useState<'books' | 'rating' | 'classic'>('books');
  const [activeBar, setActiveBar] = useState<number | null>(null);
  const [openInsight, setOpenInsight] = useState<number | null>(null);
  const [showAllVoluminous, setShowAllVoluminous] = useState(false);

  // ── Data ──
  const yearData = classicSharePerYear(books);
  const countryData = countryDataFull(books, 15);
  const genreStats = genreBreakdownWithRating(books);
  const countryRatings = avgRatingByCountry(books, 10, 2);
  const countryCounts = topCountries(books, 10);
  const epochGroups = booksByEpoch(books);
  const pageBuckets = pagesBucketStats(books);
  const consensus = booksByConsensus(books, ratings);

  // Key numbers
  const ratedBooks = books.filter(b => b.ratingTotal > 0);
  const overallAvg = ratedBooks.length
    ? (ratedBooks.reduce((s, b) => s + b.ratingTotal, 0) / ratedBooks.length).toFixed(2)
    : '—';
  const pctAbove7 = ratedBooks.length
    ? Math.round((ratedBooks.filter(b => b.ratingTotal >= 7).length / ratedBooks.length) * 100)
    : 0;
  const classicCount = books.filter(b => b.isClassic).length;
  const modernCount = books.filter(b => !b.isClassic && b.yearPublished > 0).length;
  const usaCount = books.filter(b => b.country === 'США').length;
  const russiaCount = books.filter(b => b.country === 'Россия').length;

  const { total: totalCoreRatings } = coreRatingsStats(ratings);
  const allSevenCount = booksRatedByAllCore(ratings);

  // Country benchmark
  const countMap = Object.fromEntries(countryCounts.map(c => [c.country, c.count]));
  const keyCountries = ['Германия', 'Россия', 'США', 'Великобритания', 'Франция'];
  const countryBenchmark = keyCountries
    .map(name => ({
      name,
      count: countMap[name] ?? 0,
      avg: countryRatings.find(c => c.country === name)?.avg ?? 0,
    }))
    .filter(c => c.count > 0);

  const otherBooks = books.filter(b => b.country && !keyCountries.includes(b.country));
  const otherRated = otherBooks.filter(b => b.ratingTotal > 0);
  const otherAvg = otherRated.length
    ? +(otherRated.reduce((s, b) => s + b.ratingTotal, 0) / otherRated.length).toFixed(2)
    : 0;

  // Consensus categories
  const highMeanLowStd = consensus
    .filter(b => b.mean >= 8 && b.std <= 1.5 && b.nRaters >= 4)
    .sort((a, b) => b.mean - a.mean)
    .slice(0, 6);
  const highMeanHighStd = consensus
    .filter(b => b.mean >= 7 && b.std >= 2.0 && b.nRaters >= 4)
    .sort((a, b) => b.std - a.std)
    .slice(0, 5);
  const lowMeanHighStd = consensus
    .filter(b => b.mean <= 5.5 && b.std >= 2.0 && b.nRaters >= 4)
    .sort((a, b) => a.mean - b.mean)
    .slice(0, 5);

  // Big books
  const bigBooks = [...books]
    .filter(b => b.avgPages >= 500 && b.ratingTotal > 0)
    .sort((a, b) => b.avgPages - a.avgPages)
    .slice(0, 8);

  const handleInsightToggle = (index: number) => {
    setOpenInsight(prev => (prev === index ? null : index));
  };

  // Genre sorted by rating for insight block 2
  const genreByRating = [...genreStats]
    .filter(g => g.count >= 3)
    .sort((a, b) => b.avgRating - a.avgRating);

  // Low-rated books in polarising genres
  const lowGenres = ['Магический реализм', 'Антиутопия', 'Фантастика'];
  const underwhelming = books
    .filter(b => lowGenres.includes(b.genre) && b.ratingTotal > 0 && b.ratingTotal <= 4.5)
    .sort((a, b) => a.ratingTotal - b.ratingTotal)
    .slice(0, 6);

  // Growth phases
  const phaseAvg = (from: number, to: number) => {
    const slice = yearData.filter(y => y.year >= from && y.year <= to && y.avgRating > 0);
    return slice.length > 0
      ? (slice.reduce((s, y) => s + y.avgRating, 0) / slice.length).toFixed(2)
      : '—';
  };
  const phases = [
    { label: 'Фаза I: Поиск', years: '2011–2015', avg: phaseAvg(2011, 2015), desc: '100% классики в 2011 → провал 2012 → эксперименты с постмодернизмом. Количество опередило качество отбора.' },
    { label: 'Фаза II: Стабилизация', years: '2016–2020', avg: phaseAvg(2016, 2020), desc: 'Баланс классики и современной прозы. Рейтинги выровнялись на уровне 7.0–7.5.' },
    { label: 'Фаза III: Зрелость', years: '2021–2025', avg: phaseAvg(2021, 2025), desc: 'Клуб научился выбирать. 2023 — лучший год (7.66). 2025 — ренессанс семейной саги.' },
  ];
  const bestYear = [...yearData].filter(y => y.avgRating > 0).sort((a, b) => b.avgRating - a.avgRating)[0];
  const worstYear = [...yearData].filter(y => y.avgRating > 0).sort((a, b) => a.avgRating - b.avgRating)[0];

  const chartDataKey = chartMode === 'books' ? 'count' : chartMode === 'rating' ? 'avgRating' : 'classicPct';
  const getChartVal = (d: { count: number; avgRating: number; classicPct: number }) =>
    chartMode === 'books' ? d.count : chartMode === 'rating' ? d.avgRating : d.classicPct;
  const activeChartData = viewMode === 'years' ? yearData : countryData;
  const chartPosVals = activeChartData.map(getChartVal).filter(v => v > 0);
  const chartMax = chartPosVals.length ? Math.max(...chartPosVals) : 0;
  const chartMin = chartPosVals.length ? Math.min(...chartPosVals) : 0;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderBarLabel = (props: any) => {
    const { x, y, width, value } = props as { x: number; y: number; width: number; value: number };
    if (!value) return null;
    const isMax = value === chartMax;
    const isMin = value === chartMin;
    const labelText = chartMode === 'classic' ? `${value}%`
      : chartMode === 'rating' ? value.toFixed(1)
      : String(value);
    const cx = x + width / 2;
    return (
      <g>
        {(isMax || isMin) && (
          <text x={cx} y={y - 24} textAnchor="middle" fontFamily="var(--font-mono)" fontSize={8} fill="var(--ink2)">
            {isMax ? '▲' : '▼'}
          </text>
        )}
        <text x={cx} y={y - 6} textAnchor="middle" fontFamily="var(--font-mono)" fontSize={11} fill="var(--ink)">
          {labelText}
        </text>
      </g>
    );
  };

  return (
    <section id="analytics" className={`section ${styles.analytics}`} aria-labelledby="analytics-heading">
      <div className="container">
        <SectionLabel number="02" text="Аналитика" />
        <h2 id="analytics-heading" className={styles.title}>
          15 лет в цифрах
        </h2>

        {/* ── A. TIMELINE CHART ── */}
        <div className={styles.group}>
          <div className={styles.groupHeader}>
            <div className={styles.toggleRow} style={{ marginLeft: 0, marginRight: 'auto' }}>
              {(['years', 'countries'] as const).map((vm, i) => (
                <span key={vm} className={styles.toggleGroup}>
                  {i > 0 && <span className={styles.toggleSep}>|</span>}
                  <button
                    className={`${styles.toggleBtn} ${viewMode === vm ? styles.toggleBtnActive : ''}`}
                    onClick={() => { setViewMode(vm); setActiveBar(null); }}
                  >
                    {vm === 'years' ? 'По годам' : 'По странам'}
                  </button>
                </span>
              ))}
            </div>
            <div className={styles.toggleRow}>
              {(['books', 'rating', 'classic'] as const).map((mode, i) => (
                <span key={mode} className={styles.toggleGroup}>
                  {i > 0 && <span className={styles.toggleSep}>|</span>}
                  <button
                    className={`${styles.toggleBtn} ${chartMode === mode ? styles.toggleBtnActive : ''}`}
                    onClick={() => { setChartMode(mode); setActiveBar(null); }}
                  >
                    {mode === 'books' ? 'Книги' : mode === 'rating' ? 'Рейтинг' : '% классики'}
                  </button>
                </span>
              ))}
            </div>
          </div>

          <ResponsiveContainer width="100%" height={viewMode === 'countries' ? 320 : 280}>
            <BarChart
              data={activeChartData}
              margin={{ top: 36, right: 4, left: -20, bottom: viewMode === 'countries' ? 48 : 0 }}
            >
              <CartesianGrid vertical={false} stroke="var(--hair)" strokeDasharray="1 5" />
              <XAxis
                dataKey={viewMode === 'years' ? 'year' : 'country'}
                tick={{ fill: 'var(--ink2)', fontFamily: 'var(--font-mono)', fontSize: viewMode === 'countries' ? 10 : 11 }}
                angle={viewMode === 'countries' ? -35 : 0}
                textAnchor={viewMode === 'countries' ? 'end' : 'middle'}
                axisLine={{ stroke: 'var(--hair)' }}
                tickLine={false}
              />
              <YAxis
                domain={chartMode === 'rating' ? [5, 10] : chartMode === 'classic' ? [0, 100] : undefined}
                ticks={chartMode === 'rating' ? [5, 6, 7, 8, 9, 10] : chartMode === 'classic' ? [0, 25, 50, 75, 100] : undefined}
                tick={{ fill: 'var(--ink2)', fontFamily: 'var(--font-mono)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                content={viewMode === 'years' ? <TimelineTooltip /> : <CountryTooltip />}
                cursor={{ fill: 'var(--hair)', opacity: 0.4 }}
                wrapperStyle={{ pointerEvents: 'auto' }}
              />
              <Bar
                dataKey={chartDataKey}
                radius={0}
                isAnimationActive={false}
                onMouseEnter={(_, index) => setActiveBar(index)}
                onMouseLeave={() => setActiveBar(null)}
              >
                <LabelList
                  dataKey={chartDataKey}
                  content={renderBarLabel}
                />
                {activeChartData.map((entry, index) => (
                  <Cell
                    key={viewMode === 'years' ? (entry as typeof yearData[0]).year : (entry as typeof countryData[0]).country}
                    fill={activeBar === index ? 'var(--accent)' : '#666666'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* ── B. BIG NUMBERS ── */}
        <div className={styles.group}>
          <span className={styles.groupLabel}>Ключевые цифры</span>
          <div className={styles.bigNumsGrid}>
            <div className={styles.bigNumItem}>
              <span className={`${styles.bigNum} ${styles.bigNumAccent}`}>{overallAvg}</span>
              <span className={styles.bigNumDivider} aria-hidden="true">—</span>
              <span className={styles.bigNumLabel}>средний рейтинг</span>
              <span className={styles.bigNumSub}>за 15 лет</span>
            </div>
            <div className={styles.bigNumItem}>
              <span className={`${styles.bigNum} ${styles.bigNumAccent}`}>{pctAbove7}%</span>
              <span className={styles.bigNumDivider} aria-hidden="true">—</span>
              <span className={styles.bigNumLabel}>книг выше</span>
              <span className={styles.bigNumSub}>7 баллов</span>
            </div>
            <div className={styles.bigNumItem}>
              <span className={styles.bigNum}>{totalCoreRatings}</span>
              <span className={styles.bigNumDivider} aria-hidden="true">—</span>
              <span className={styles.bigNumLabel}>оценок</span>
              <span className={styles.bigNumSub}>9 участниц</span>
            </div>
            <div className={styles.bigNumItem}>
              <span className={styles.bigNum}>{classicCount}&nbsp;/&nbsp;{modernCount}</span>
              <span className={styles.bigNumDivider} aria-hidden="true">—</span>
              <span className={styles.bigNumLabel}>классика / современность</span>
              <span className={styles.bigNumSub}>до 1970 / после 1970</span>
            </div>
            <div className={styles.bigNumItem}>
              <span className={styles.bigNum}>{usaCount}&nbsp;/&nbsp;{russiaCount}</span>
              <span className={styles.bigNumDivider} aria-hidden="true">—</span>
              <span className={styles.bigNumLabel}>США — Россия</span>
              <span className={styles.bigNumSub}>литературный нейтралитет</span>
            </div>
            <div className={styles.bigNumItem}>
              <span className={styles.bigNum}>{allSevenCount}</span>
              <span className={styles.bigNumDivider} aria-hidden="true">—</span>
              <span className={styles.bigNumLabel}>книг оценили</span>
              <span className={styles.bigNumSub}>все участницы</span>
            </div>
          </div>

          <div className={styles.cohortsBlock}>
            <span className={styles.subLabel}>Распределение рейтингов</span>
            <RatingDotPlot books={ratedBooks} />
          </div>
        </div>

        {/* ── D. INSIGHT BLOCKS ── */}
        <div className={styles.insightSection}>
          <span className={styles.groupLabel}>Инсайты</span>

          <InsightBlock
            index={0}
            icon={<IconHourglass />}
            title="Время — лучший редактор"
            subtitle="Какая эпоха наша любимая?"
            teaser={epochGroups.filter(e => e.count >= 3).sort((a, b) => b.avgRating - a.avgRating)[0]?.avgRating.toFixed(2) ?? '—'}
            teaserLabel={epochGroups.filter(e => e.count >= 3).sort((a, b) => b.avgRating - a.avgRating)[0]?.label ?? ''}
            isOpen={openInsight === 0}
            onToggle={() => handleInsightToggle(0)}
          >
            <div className={styles.insightTable}>
              <div className={styles.insightTableHeader}>
                <span>Эпоха</span>
                <span style={{ textAlign: 'center' }}>Книг</span>
                <span style={{ textAlign: 'right' }}>Рейтинг</span>
              </div>
              {epochGroups.map(eg => (
                <div key={eg.label} className={styles.insightTableRow}>
                  <span>{eg.label}</span>
                  <span className={styles.insightTableNum}>{eg.count}</span>
                  <span className={`${styles.insightTableRating} ${eg.avgRating >= 7.3 ? styles.ratingHigh : eg.avgRating <= 6.3 ? styles.ratingLow : ''}`}>
                    {eg.avgRating > 0 ? eg.avgRating.toFixed(2) : '—'}
                  </span>
                </div>
              ))}
            </div>
            <div className={styles.insightCallout}>
              <strong>Эпоха 1990–2009 — антирекорд:</strong> средний рейтинг 5.97 — единственная группа ниже 6. Ни у одного участника это не любимое десятилетие.
            </div>
          </InsightBlock>

          <InsightBlock
            index={1}
            icon={<IconLayers />}
            title="Фэнтези победило антиутопию"
            subtitle="Клуб выбирает судьбы, а не концепции"
            teaser={genreByRating[0]?.avgRating.toFixed(2) ?? '—'}
            teaserLabel={genreByRating[0]?.genre ?? ''}
            isOpen={openInsight === 1}
            onToggle={() => handleInsightToggle(1)}
          >
            <div className={styles.insightTable}>
              <div className={styles.insightTableHeader}>
                <span>Жанр</span>
                <span style={{ textAlign: 'center' }}>Книг</span>
                <span style={{ textAlign: 'right' }}>Рейтинг</span>
              </div>
              {genreByRating.map(g => (
                <div key={g.genre} className={styles.insightTableRow}>
                  <span>{g.genre}</span>
                  <span className={styles.insightTableNum}>{g.count}</span>
                  <span className={`${styles.insightTableRating} ${g.avgRating >= 7.3 ? styles.ratingHigh : g.avgRating <= 6.5 ? styles.ratingLow : ''}`}>
                    {g.avgRating.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
            {underwhelming.length > 0 && (
              <div className={styles.insightSubsection}>
                <span className={styles.insightSubsectionTitle}>Самые разочаровавшие книги нишевых жанров</span>
                <div className={styles.bookList}>
                  {underwhelming.map(b => (
                    <div key={b.bookId} className={styles.bookListRow}>
                      <span className={styles.bookListTitle}>«{b.title}»</span>
                      <span className={styles.bookListAuthor}>{b.author}</span>
                      <span className={`${styles.bookListRating} ${styles.ratingLow}`}>{b.ratingTotal.toFixed(1)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </InsightBlock>

          <InsightBlock
            index={2}
            icon={<IconFlag />}
            title="Не Россия и не США — победила Германия"
            subtitle="А что с Францией?"
            teaser="6.33"
            teaserLabel="средний рейтинг"
            isOpen={openInsight === 2}
            onToggle={() => handleInsightToggle(2)}
          >
            <div className={styles.insightTable}>
              <div className={styles.insightTableHeader}>
                <span>Страна</span>
                <span style={{ textAlign: 'center' }}>Книг</span>
                <span style={{ textAlign: 'right' }}>Рейтинг</span>
              </div>
              {countryBenchmark.map(c => (
                <div key={c.name} className={styles.insightTableRow}>
                  <span>
                    {c.name}
                    {c.name === 'Германия' && <span className={styles.tagUp}> ↑ лучшая</span>}
                    {c.name === 'Франция' && <span className={styles.tagDown}> ↓ аутсайдер</span>}
                  </span>
                  <span className={styles.insightTableNum}>{c.count}</span>
                  <span className={`${styles.insightTableRating} ${c.avg >= 7.3 ? styles.ratingHigh : c.avg <= 6.5 ? styles.ratingLow : ''}`}>
                    {c.avg > 0 ? c.avg.toFixed(2) : '—'}
                  </span>
                </div>
              ))}
              {otherBooks.length > 0 && (
                <div className={`${styles.insightTableRow} ${styles.insightTableRowOther}`}>
                  <span>Другие страны</span>
                  <span className={styles.insightTableNum}>{otherBooks.length}</span>
                  <span className={styles.insightTableRating}>
                    {otherAvg > 0 ? otherAvg.toFixed(2) : '—'}
                  </span>
                </div>
              )}
            </div>
            <div className={styles.insightCallout}>
              <strong>Французский парадокс:</strong> 18 прочитанных книг — и самый низкий средний рейтинг среди топ-5. Клуб возвращается к французской прозе снова и снова — и снова остаётся недоволен.
            </div>
          </InsightBlock>

          <InsightBlock
            index={3}
            icon={<IconDiverge />}
            title="Книги, которые раскололи кружок"
            subtitle="От любви до ненависти..."
            teaser="0.39"
            teaserLabel="макс. корреляция"
            isOpen={openInsight === 3}
            onToggle={() => handleInsightToggle(3)}
          >
            <div className={styles.insightCallout}>
              <strong>Std (стандартное отклонение)</strong> — насколько разошлись оценки. Std = 0: все поставили одинаково. Std = 3+: полярные мнения.
            </div>
            {highMeanLowStd.length > 0 && (
              <div className={styles.insightSubsection}>
                <span className={styles.insightSubsectionTitle}>Книги-консенсусы — все согласны</span>
                <div className={styles.bookList}>
                  {highMeanLowStd.map(b => (
                    <div key={b.title} className={styles.bookListRow}>
                      <span className={styles.bookListTitleBlock}>
                        <span className={styles.bookListTitle}>«{b.title}»</span>
                        <span className={styles.bookListAuthor}>{b.author}</span>
                      </span>
                      <span className={`${styles.bookListRating} ${styles.ratingHigh}`}>{b.mean.toFixed(1)}</span>
                      <span className={styles.bookListStd}>±{b.std}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {highMeanHighStd.length > 0 && (
              <div className={styles.insightSubsection}>
                <span className={styles.insightSubsectionTitle}>Спорные любимицы — высокий рейтинг, мнения расходятся</span>
                <div className={styles.bookList}>
                  {highMeanHighStd.map(b => (
                    <div key={b.title} className={styles.bookListRow}>
                      <span className={styles.bookListTitleBlock}>
                        <span className={styles.bookListTitle}>«{b.title}»</span>
                        <span className={styles.bookListAuthor}>{b.author}</span>
                      </span>
                      <span className={`${styles.bookListRating} ${styles.ratingHigh}`}>{b.mean.toFixed(1)}</span>
                      <span className={styles.bookListStd}>±{b.std}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {lowMeanHighStd.length > 0 && (
              <div className={styles.insightSubsection}>
                <span className={styles.insightSubsectionTitle}>Максимальный расколбас — низкий рейтинг и полярные оценки</span>
                <div className={styles.bookList}>
                  {lowMeanHighStd.map(b => (
                    <div key={b.title} className={styles.bookListRow}>
                      <span className={styles.bookListTitleBlock}>
                        <span className={styles.bookListTitle}>«{b.title}»</span>
                        <span className={styles.bookListAuthor}>{b.author}</span>
                      </span>
                      <span className={`${styles.bookListRating} ${styles.ratingLow}`}>{b.mean.toFixed(1)}</span>
                      <span className={styles.bookListStd}>±{b.std}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </InsightBlock>

          <InsightBlock
            index={4}
            icon={<IconTrendUp />}
            title="Клуб умеет расти"
            subtitle="От хаоса первых лет — к стабильно высокому качеству"
            teaser="7.4+"
            teaserLabel="avg с 2019 года"
            isOpen={openInsight === 4}
            onToggle={() => handleInsightToggle(4)}
          >
            <div className={styles.phasesGrid}>
              {phases.map(p => (
                <div key={p.label} className={styles.phaseCard}>
                  <div className={styles.phaseHeader}>
                    <span className={styles.phaseLabel}>{p.label}</span>
                    <span className={styles.phaseYears}>{p.years}</span>
                    <span className={`${styles.phaseAvg} ${+p.avg >= 7.3 ? styles.ratingHigh : ''}`}>
                      avg {p.avg}
                    </span>
                  </div>
                  <p className={styles.phaseDesc}>{p.desc}</p>
                </div>
              ))}
            </div>
            {bestYear && worstYear && (
              <div className={styles.yearHighlights}>
                <div className={styles.yearHighlight}>
                  <span className={styles.yearHighlightLabel}>Лучший год</span>
                  <span className={`${styles.yearHighlightYear} ${styles.ratingHigh}`}>{bestYear.year}</span>
                  <span className={styles.yearHighlightNote}>avg {bestYear.avgRating.toFixed(2)} · {bestYear.count} книг</span>
                </div>
                <div className={styles.yearHighlight}>
                  <span className={styles.yearHighlightLabel}>Худший год</span>
                  <span className={`${styles.yearHighlightYear} ${styles.ratingLow}`}>{worstYear.year}</span>
                  <span className={styles.yearHighlightNote}>avg {worstYear.avgRating.toFixed(2)} · {worstYear.count} книг</span>
                </div>
              </div>
            )}
          </InsightBlock>

          <InsightBlock
            index={5}
            icon={<IconBooks />}
            title="Размер имеет значение?"
            subtitle="Теперь доказано статистикой"
            teaser="7.40"
            teaserLabel="500–699 страниц"
            isOpen={openInsight === 5}
            onToggle={() => handleInsightToggle(5)}
          >
            <div className={styles.insightTable}>
              <div className={styles.insightTableHeader}>
                <span>Объём</span>
                <span style={{ textAlign: 'center' }}>Книг</span>
                <span style={{ textAlign: 'right' }}>Рейтинг</span>
              </div>
              {pageBuckets.map(pb => (
                <div key={pb.label} className={styles.insightTableRow}>
                  <span>{pb.label}</span>
                  <span className={styles.insightTableNum}>{pb.count}</span>
                  <span className={`${styles.insightTableRating} ${pb.avgRating >= 7.3 ? styles.ratingHigh : pb.avgRating <= 6.5 ? styles.ratingLow : ''}`}>
                    {pb.avgRating > 0 ? pb.avgRating.toFixed(2) : '—'}
                  </span>
                </div>
              ))}
            </div>
            <div className={styles.insightSubsection}>
              <span className={styles.insightSubsectionTitle}>Самые объёмные книги клуба</span>
              <div className={styles.bookList}>
                {(showAllVoluminous ? bigBooks : bigBooks.slice(0, 5)).map(b => (
                  <div key={b.bookId} className={styles.bookListRow}>
                    <span className={styles.bookListTitle}>«{b.title}»</span>
                    <span className={styles.bookListAuthor}>{b.author} · {b.avgPages} стр.</span>
                    <span className={`${styles.bookListRating} ${b.ratingTotal >= 8 ? styles.ratingHigh : ''}`}>
                      {b.ratingTotal.toFixed(1)}
                    </span>
                  </div>
                ))}
              </div>
              {bigBooks.length > 5 && (
                <button className={styles.showMoreBtn} onClick={() => setShowAllVoluminous(v => !v)}>
                  {showAllVoluminous ? 'Свернуть' : `Ещё ${bigBooks.length - 5} книг`}
                </button>
              )}
            </div>
          </InsightBlock>
        </div>

      </div>
    </section>
  );
}
