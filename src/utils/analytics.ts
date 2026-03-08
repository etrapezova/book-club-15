import type {
  Book,
  PersonRating,
  YearlyCount,
  YearlyData,
  YearlyDataFull,
  CountryCount,
  GenreCount,
  GenreStats,
  AgeGroupStats,
  PageBucketStats,
  BookConsensus,
  ClassicSplit,
  PersonStats,
  InterestingFact,
  ReaderProfileCard,
  ReaderContrast,
} from '../types/data';

export function booksPerYearWithBooks(books: Book[]): YearlyData[] {
  const map: Record<number, Book[]> = {};
  for (const b of books) {
    if (!map[b.yearRead]) map[b.yearRead] = [];
    map[b.yearRead].push(b);
  }
  return Object.entries(map)
    .map(([year, bks]) => ({ year: +year, count: bks.length, books: bks }))
    .sort((a, b) => a.year - b.year);
}

export function avgRatingPerYear(books: Book[]): { year: number; avg: number }[] {
  const map: Record<number, { sum: number; count: number }> = {};
  for (const b of books) {
    if (b.ratingTotal > 0) {
      if (!map[b.yearRead]) map[b.yearRead] = { sum: 0, count: 0 };
      map[b.yearRead].sum += b.ratingTotal;
      map[b.yearRead].count++;
    }
  }
  return Object.entries(map)
    .map(([year, { sum, count }]) => ({ year: +year, avg: +(sum / count).toFixed(2) }))
    .sort((a, b) => a.year - b.year);
}

export function avgRatingByCountry(
  books: Book[],
  limit = 5,
  minBooks = 3
): { country: string; avg: number; count: number }[] {
  const map: Record<string, { sum: number; count: number }> = {};
  for (const b of books) {
    if (b.country && b.ratingTotal > 0) {
      if (!map[b.country]) map[b.country] = { sum: 0, count: 0 };
      map[b.country].sum += b.ratingTotal;
      map[b.country].count++;
    }
  }
  return Object.entries(map)
    .filter(([, { count }]) => count >= minBooks)
    .map(([country, { sum, count }]) => ({ country, avg: +(sum / count).toFixed(2), count }))
    .sort((a, b) => b.avg - a.avg)
    .slice(0, limit);
}

export function ratingCohorts(books: Book[]): { label: string; count: number; pct: number }[] {
  const rated = books.filter(b => b.ratingTotal > 0);
  const total = rated.length;
  const brackets = [
    { label: '≥ 9', min: 9, max: 11 },
    { label: '8–9', min: 8, max: 9 },
    { label: '7–8', min: 7, max: 8 },
    { label: '6–7', min: 6, max: 7 },
    { label: '< 6', min: 0, max: 6 },
  ];
  return brackets.map(br => {
    const count = rated.filter(b => b.ratingTotal >= br.min && b.ratingTotal < br.max).length;
    return { label: br.label, count, pct: Math.round((count / total) * 100) };
  });
}

export function booksPerYear(books: Book[]): YearlyCount[] {
  const map: Record<number, number> = {};
  for (const b of books) {
    map[b.yearRead] = (map[b.yearRead] ?? 0) + 1;
  }
  return Object.entries(map)
    .map(([year, count]) => ({ year: +year, count }))
    .sort((a, b) => a.year - b.year);
}

export function topCountries(books: Book[], limit = 10): CountryCount[] {
  const map: Record<string, number> = {};
  for (const b of books) {
    if (b.country) map[b.country] = (map[b.country] ?? 0) + 1;
  }
  return Object.entries(map)
    .map(([country, count]) => ({ country, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export function genreBreakdown(books: Book[]): GenreCount[] {
  const map: Record<string, number> = {};
  for (const b of books) {
    if (b.genre) map[b.genre] = (map[b.genre] ?? 0) + 1;
  }
  return Object.entries(map)
    .map(([genre, count]) => ({ genre, count }))
    .sort((a, b) => b.count - a.count);
}

export function classicVsModern(books: Book[]): ClassicSplit {
  let classic = 0;
  let modern = 0;
  for (const b of books) {
    if (b.yearPublished > 0) {
      b.isClassic ? classic++ : modern++;
    }
  }
  return { classic, modern };
}

export function top30(books: Book[]): Book[] {
  return [...books]
    .filter(b => b.ratingTotal > 0)
    .sort((a, b) => b.ratingTotal - a.ratingTotal)
    .slice(0, 30);
}

export function totalPages(books: Book[]): number {
  return books.reduce((sum, b) => sum + (b.avgPages || 0), 0);
}

const TREND_PERIODS = [
  { label: '2011–2015', from: 2011, to: 2015 },
  { label: '2016–2020', from: 2016, to: 2020 },
  { label: '2021–2025', from: 2021, to: 2025 },
];

export function personStats(
  ratings: PersonRating[],
  books: Book[]
): PersonStats[] {
  const grouped: Record<string, PersonRating[]> = {};
  for (const r of ratings) {
    if (!grouped[r.name]) grouped[r.name] = [];
    grouped[r.name].push(r);
  }

  const bookMap = new Map(books.map(b => [b.bookId, b]));

  const result = Object.entries(grouped)
    .map(([name, rs]) => {
      const valid = rs.filter(r => r.ratingFinal > 0);
      const avg = valid.length
        ? valid.reduce((s, r) => s + r.ratingFinal, 0) / valid.length
        : 0;
      const ratings_ = valid.map(r => r.ratingFinal);
      const topRating = Math.max(...ratings_, 0);
      const lowestRating = Math.min(...ratings_, 10);
      const topR = valid.find(r => r.ratingFinal === topRating);
      const topBook = topR ? (bookMap.get(topR.bookId) ?? null) : null;

      const tenBooks = valid
        .filter(r => r.ratingFinal === 10)
        .map(r => {
          const book = bookMap.get(r.bookId);
          return { title: r.title, author: r.author, country: book?.country ?? '', yearPublished: book?.yearPublished ?? 0, genre: book?.genre ?? '' };
        });

      const lowBooks = valid
        .filter(r => r.ratingFinal >= 1 && r.ratingFinal <= 5)
        .sort((a, b) => a.ratingFinal - b.ratingFinal)
        .map(r => {
          const book = bookMap.get(r.bookId);
          return { title: r.title, author: r.author, country: book?.country ?? '', yearPublished: book?.yearPublished ?? 0, genre: book?.genre ?? '', rating: r.ratingFinal };
        });

      // Genre + country counts
      const genreCounts: Record<string, number> = {};
      const countryCounts: Record<string, number> = {};
      for (const r of valid) {
        const book = bookMap.get(r.bookId);
        if (book?.genre) genreCounts[book.genre] = (genreCounts[book.genre] ?? 0) + 1;
        if (book?.country) countryCounts[book.country] = (countryCounts[book.country] ?? 0) + 1;
      }
      const favoriteGenre = Object.entries(genreCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';
      const favoriteCountry = Object.entries(countryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';

      // Avg rating for favorite genre / country
      const genreRs = favoriteGenre ? valid.filter(r => bookMap.get(r.bookId)?.genre === favoriteGenre) : [];
      const favoriteGenreAvg = genreRs.length ? +(genreRs.reduce((s, r) => s + r.ratingFinal, 0) / genreRs.length).toFixed(2) : 0;

      const countryRs = favoriteCountry ? valid.filter(r => bookMap.get(r.bookId)?.country === favoriteCountry) : [];
      const favoriteCountryAvg = countryRs.length ? +(countryRs.reduce((s, r) => s + r.ratingFinal, 0) / countryRs.length).toFixed(2) : 0;

      // Favorite epoch: era with highest avg rating (min 3 books)
      const epochMap: Record<string, number[]> = {};
      for (const r of valid) {
        const year = bookMap.get(r.bookId)?.yearPublished ?? 0;
        if (year <= 0) continue;
        const epoch = year < 1900 ? 'XIX век' : year < 1950 ? '1900–1950' : year < 2000 ? '1950–2000' : 'XXI век';
        if (!epochMap[epoch]) epochMap[epoch] = [];
        epochMap[epoch].push(r.ratingFinal);
      }
      const epochRanked = Object.entries(epochMap)
        .filter(([, rs]) => rs.length >= 3)
        .map(([epoch, rs]) => ({ epoch, avg: rs.reduce((s, v) => s + v, 0) / rs.length }))
        .sort((a, b) => b.avg - a.avg);
      const favoriteEpoch = epochRanked[0]?.epoch ?? '';
      const favoriteEpochAvg = epochRanked[0] ? +epochRanked[0].avg.toFixed(2) : 0;

      // Standard deviation
      const variance = ratings_.length > 1
        ? ratings_.reduce((s, v) => s + (v - avg) ** 2, 0) / ratings_.length
        : 0;
      const ratingStdDev = Math.sqrt(variance);

      // Trend by 3 periods
      const trendByPeriod = TREND_PERIODS.map(({ label, from, to }) => {
        const periodRs = valid.filter(r => r.yearRead >= from && r.yearRead <= to);
        const periodAvg = periodRs.length > 0
          ? +(periodRs.reduce((s, r) => s + r.ratingFinal, 0) / periodRs.length).toFixed(1)
          : 0;
        return { label, avg: periodAvg };
      });

      return {
        name,
        avgRating: avg,
        booksRated: valid.length,
        topBook,
        lowestRating,
        highestRating: topRating,
        ratings: rs,
        tenBooks,
        lowBooks,
        favoriteGenre,
        favoriteGenreAvg,
        favoriteCountry,
        favoriteCountryAvg,
        favoriteEpoch,
        favoriteEpochAvg,
        ratingStdDev,
        trendByPeriod,
        closestMatch: null as { name: string; mad: number; sharedBooks: number } | null,
      };
    })
    .sort((a, b) => b.booksRated - a.booksRated);

  // Second pass: compute closest match by mean absolute difference on shared books
  for (const person of result) {
    const personMap = new Map(
      person.ratings.filter(r => r.ratingFinal > 0).map(r => [r.bookId, r.ratingFinal])
    );
    let bestName: string | null = null;
    let bestMAD = Infinity;
    let bestShared = 0;
    for (const other of result) {
      if (other.name === person.name) continue;
      const shared = other.ratings.filter(r => r.ratingFinal > 0 && personMap.has(r.bookId));
      if (shared.length < 10) continue;
      const mad = shared.reduce((s, r) => s + Math.abs(r.ratingFinal - (personMap.get(r.bookId) ?? 0)), 0) / shared.length;
      if (mad < bestMAD) { bestMAD = mad; bestName = other.name; bestShared = shared.length; }
    }
    person.closestMatch = bestName ? { name: bestName, mad: +bestMAD.toFixed(2), sharedBooks: bestShared } : null;
  }

  return result;
}

export function interestingFacts(books: Book[]): InterestingFact[] {
  const topRated = [...books].sort((a, b) => b.ratingTotal - a.ratingTotal)[0];
  const lowest = [...books]
    .filter(b => b.ratingTotal > 0)
    .sort((a, b) => a.ratingTotal - b.ratingTotal)[0];
  const mostReadYear = booksPerYear(books).sort((a, b) => b.count - a.count)[0];
  const totalPagesCount = totalPages(books);
  const countries = topCountries(books, 1)[0];
  const longestBook = [...books].sort((a, b) => b.avgPages - a.avgPages)[0];
  const oldestBook = [...books]
    .filter(b => b.yearPublished > 0)
    .sort((a, b) => a.yearPublished - b.yearPublished)[0];

  return [
    {
      label: 'Самый высокий рейтинг',
      value: topRated ? `${topRated.ratingTotal.toFixed(2)}` : '—',
      note: topRated ? `«${topRated.title}» — ${topRated.author}` : undefined,
    },
    {
      label: 'Самый низкий рейтинг',
      value: lowest ? `${lowest.ratingTotal.toFixed(2)}` : '—',
      note: lowest ? `«${lowest.title}» — ${lowest.author}` : undefined,
    },
    {
      label: 'Рекордный год',
      value: mostReadYear ? `${mostReadYear.year}` : '—',
      note: mostReadYear ? `${mostReadYear.count} книг за год` : undefined,
    },
    {
      label: 'Всего страниц',
      value: totalPagesCount > 0 ? `~${Math.round(totalPagesCount / 1000) * 1000}` : '—',
      note: 'суммарный объём всех книг',
    },
    {
      label: 'Самая читаемая страна',
      value: countries?.country ?? '—',
      note: countries ? `${countries.count} книг` : undefined,
    },
    {
      label: 'Самая длинная книга',
      value: longestBook ? `${longestBook.avgPages} стр.` : '—',
      note: longestBook ? `«${longestBook.title}»` : undefined,
    },
    {
      label: 'Самая старая книга',
      value: oldestBook ? `${oldestBook.yearPublished} г.` : '—',
      note: oldestBook ? `«${oldestBook.title}» — ${oldestBook.author}` : undefined,
    },
  ];
}

export function booksByCountDecade(books: Book[]): Record<string, number> {
  const map: Record<string, number> = {};
  for (const b of books) {
    if (b.yearPublished > 0) {
      const decade = `${Math.floor(b.yearPublished / 10) * 10}-е`;
      map[decade] = (map[decade] ?? 0) + 1;
    }
  }
  return map;
}

// ── New functions (Этап 2) ──

/** Unified per-year data: count + books + avgRating + % classics. */
export function classicSharePerYear(books: Book[]): YearlyDataFull[] {
  const map: Record<number, Book[]> = {};
  for (const b of books) {
    if (!map[b.yearRead]) map[b.yearRead] = [];
    map[b.yearRead].push(b);
  }
  return Object.entries(map)
    .map(([year, bks]) => {
      const rated = bks.filter(b => b.ratingTotal > 0);
      const avgRating =
        rated.length > 0
          ? +(rated.reduce((s, b) => s + b.ratingTotal, 0) / rated.length).toFixed(2)
          : 0;
      const classics = bks.filter(b => b.isClassic).length;
      const classicPct = bks.length > 0 ? Math.round((classics / bks.length) * 100) : 0;
      return { year: +year, count: bks.length, books: bks, avgRating, classicPct };
    })
    .sort((a, b) => a.year - b.year);
}

/** Genre breakdown with avg rating, sorted by count desc. */
export function genreBreakdownWithRating(books: Book[]): GenreStats[] {
  const map: Record<string, { sum: number; count: number; ratedCount: number }> = {};
  for (const b of books) {
    if (!b.genre) continue;
    if (!map[b.genre]) map[b.genre] = { sum: 0, count: 0, ratedCount: 0 };
    map[b.genre].count++;
    if (b.ratingTotal > 0) {
      map[b.genre].sum += b.ratingTotal;
      map[b.genre].ratedCount++;
    }
  }
  return Object.entries(map)
    .map(([genre, { sum, count, ratedCount }]) => ({
      genre,
      count,
      avgRating: ratedCount > 0 ? +(sum / ratedCount).toFixed(2) : 0,
    }))
    .sort((a, b) => b.count - a.count);
}

/** Books grouped by age at time of reading, with avg rating per group. */
export function booksByAgeGroup(books: Book[]): AgeGroupStats[] {
  const buckets: { label: string; min: number; max: number }[] = [
    { label: '0–10 лет', min: 0, max: 11 },
    { label: '11–30 лет', min: 11, max: 31 },
    { label: '31–60 лет', min: 31, max: 61 },
    { label: '61–100 лет', min: 61, max: 101 },
    { label: '100+ лет', min: 101, max: Infinity },
  ];
  return buckets.map(({ label, min, max }) => {
    const bks = books.filter(b => {
      if (b.yearPublished <= 0) return false;
      const age = b.yearRead - b.yearPublished;
      return age >= min && age < max && b.ratingTotal > 0;
    });
    const avg =
      bks.length > 0
        ? +(bks.reduce((s, b) => s + b.ratingTotal, 0) / bks.length).toFixed(2)
        : 0;
    return { label, count: bks.length, avgRating: avg };
  });
}

/** Books grouped by publication year epoch, with avg rating per group. */
export function booksByEpoch(books: Book[]): AgeGroupStats[] {
  const buckets: { label: string; min: number; max: number }[] = [
    { label: 'До 1900', min: 0, max: 1900 },
    { label: '1900–1929', min: 1900, max: 1930 },
    { label: '1930–1969', min: 1930, max: 1970 },
    { label: '1970–1989', min: 1970, max: 1990 },
    { label: '1990–2009', min: 1990, max: 2010 },
    { label: '2010–2025', min: 2010, max: 2026 },
  ];
  return buckets.map(({ label, min, max }) => {
    const bks = books.filter(b => {
      if (b.yearPublished <= 0) return false;
      return b.yearPublished >= min && b.yearPublished < max && b.ratingTotal > 0;
    });
    const avg =
      bks.length > 0
        ? +(bks.reduce((s, b) => s + b.ratingTotal, 0) / bks.length).toFixed(2)
        : 0;
    return { label, count: bks.length, avgRating: avg };
  });
}

/** Books grouped by page count bucket, with avg rating per group. */
export function pagesBucketStats(books: Book[]): PageBucketStats[] {
  const buckets: { label: string; min: number; max: number }[] = [
    { label: '<200 стр.', min: 0, max: 200 },
    { label: '200–349 стр.', min: 200, max: 350 },
    { label: '350–499 стр.', min: 350, max: 500 },
    { label: '500–699 стр.', min: 500, max: 700 },
    { label: '700+ стр.', min: 700, max: Infinity },
  ];
  return buckets.map(({ label, min, max }) => {
    const bks = books.filter(b => b.avgPages >= min && b.avgPages < max && b.ratingTotal > 0);
    const avg =
      bks.length > 0
        ? +(bks.reduce((s, b) => s + b.ratingTotal, 0) / bks.length).toFixed(2)
        : 0;
    return { label, count: bks.length, avgRating: avg };
  });
}

/** Per-book mean + std from individual ratings. Returns books with ≥3 raters, sorted by std desc. */
export function booksByConsensus(books: Book[], ratings: PersonRating[]): BookConsensus[] {
  const grouped: Record<string, number[]> = {};
  for (const r of ratings) {
    if (r.ratingFinal > 0) {
      if (!grouped[r.bookId]) grouped[r.bookId] = [];
      grouped[r.bookId].push(r.ratingFinal);
    }
  }
  const bookMap = new Map(books.map(b => [b.bookId, b]));
  return Object.entries(grouped)
    .filter(([, rs]) => rs.length >= 3)
    .map(([bookId, rs]) => {
      const mean = rs.reduce((s, v) => s + v, 0) / rs.length;
      const variance = rs.reduce((s, v) => s + (v - mean) ** 2, 0) / rs.length;
      const std = +Math.sqrt(variance).toFixed(2);
      const book = bookMap.get(bookId);
      return {
        title: book?.title ?? bookId,
        author: book?.author ?? '',
        mean: +mean.toFixed(2),
        std,
        nRaters: rs.length,
      };
    })
    .sort((a, b) => b.std - a.std);
}

/** Статистика оценок 7 core участниц (без Ани К. и Нади) */
export function coreRatingsStats(
  ratings: PersonRating[],
  excludeNames: string[] = ['Аня К.', 'Надя'],
): { total: number; avgPerPerson: number; participantCount: number } {
  const core = ratings.filter(r => !excludeNames.includes(r.name) && r.ratingFinal > 0);
  const participantNames = new Set(core.map(r => r.name));
  const total = core.length;
  const avgPerPerson = Math.round(total / participantNames.size);
  return { total, avgPerPerson, participantCount: participantNames.size };
}

/** Кол-во книг, которые оценили все core участницы */
export function booksRatedByAllCore(
  ratings: PersonRating[],
  excludeNames: string[] = ['Аня К.', 'Надя'],
): number {
  const core = ratings.filter(r => !excludeNames.includes(r.name) && r.ratingFinal > 0);
  const participantNames = new Set(core.map(r => r.name));
  const requiredCount = participantNames.size;
  const ratersByBook: Record<string, Set<string>> = {};
  for (const r of core) {
    if (!ratersByBook[r.bookId]) ratersByBook[r.bookId] = new Set();
    ratersByBook[r.bookId].add(r.name);
  }
  return Object.values(ratersByBook).filter(s => s.size >= requiredCount).length;
}

/** Per-country data: count + books + avgRating + % classics, sorted by count desc. */
export function countryDataFull(
  books: Book[],
  limit = 15,
): { country: string; count: number; avgRating: number; classicPct: number; books: Book[] }[] {
  const map: Record<string, Book[]> = {};
  for (const b of books) {
    if (!b.country) continue;
    if (!map[b.country]) map[b.country] = [];
    map[b.country].push(b);
  }
  return Object.entries(map)
    .map(([country, bks]) => {
      const rated = bks.filter(b => b.ratingTotal > 0);
      const avgRating =
        rated.length > 0
          ? +(rated.reduce((s, b) => s + b.ratingTotal, 0) / rated.length).toFixed(2)
          : 0;
      const classics = bks.filter(b => b.isClassic).length;
      const classicPct = bks.length > 0 ? Math.round((classics / bks.length) * 100) : 0;
      return { country, count: bks.length, avgRating, classicPct, books: bks };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

/** Количество оценок на книгу (только ненулевые ratingFinal). */
export function ratingCountByBook(ratings: PersonRating[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const r of ratings) {
    if (r.ratingFinal > 0) map.set(r.bookId, (map.get(r.bookId) ?? 0) + 1);
  }
  return map;
}

// ---- Читательский журнал участницы ----

export interface JournalEntry {
  yearRead: number;
  title: string;
  author: string;
  personalRating: number;
  groupRating: number;
  yearPublished: number;
  country: string;
  genre: string;
  isClassic: boolean;
}

export interface JournalYear {
  year: number;
  entries: JournalEntry[];
}

/** Все оценки участницы, сгруппированные по году чтения (убывающий порядок). */
export function getPersonJournal(
  personName: string,
  ratings: PersonRating[],
  books: Book[],
): JournalYear[] {
  const bookMap = new Map(books.map(b => [b.bookId, b]));
  const personRatings = ratings.filter(r => r.name === personName && r.ratingFinal > 0);

  const byYear: Record<number, JournalEntry[]> = {};
  for (const r of personRatings) {
    const book = bookMap.get(r.bookId);
    if (!byYear[r.yearRead]) byYear[r.yearRead] = [];
    byYear[r.yearRead].push({
      yearRead: r.yearRead,
      title: r.title,
      author: r.author,
      personalRating: r.ratingFinal,
      groupRating: book?.ratingTotal ?? 0,
      yearPublished: book?.yearPublished ?? 0,
      country: book?.country ?? '',
      genre: book?.genre ?? '',
      isClassic: book?.isClassic ?? false,
    });
  }

  return Object.entries(byYear)
    .map(([year, entries]) => ({ year: +year, entries }))
    .sort((a, b) => b.year - a.year);
}

// ---- Heatmap для секции Recent (04) ----

export interface HeatmapBook {
  bookId: string;
  title: string;
  author: string;
  genre: string;
  country: string;
  ratingTotal: number;
  ratings: Record<string, number>; // name → ratingFinal (0 = не оценивала)
}

export interface RecentHeatmap {
  year: number;
  participants: string[]; // упорядочены по алфавиту
  books: HeatmapBook[];   // отсортированы по ratingTotal desc
}

// ── Reader Portraits (Этап 4) ──

const CONFIDENCE_MIN_BOOKS = 20;

interface PersonMetrics {
  name: string;
  booksRated: number;
  personalAvg: number;
  systemDelta: number;
  genreDeltas: { genre: string; delta: number; count: number }[];
  classicDelta: number | null;
  trendDelta: number | null;
  madFromClub: number;
  stdDev: number;
}

function computePersonMetrics(
  name: string,
  ratings: PersonRating[],
  bookMap: Map<string, Book>
): PersonMetrics {
  const valid = ratings.filter(r => r.name === name && r.ratingFinal > 0);
  const booksRated = valid.length;

  if (booksRated === 0) {
    return { name, booksRated: 0, personalAvg: 0, systemDelta: 0, genreDeltas: [], classicDelta: null, trendDelta: null, madFromClub: 0, stdDev: 0 };
  }

  const personalAvg = valid.reduce((s, r) => s + r.ratingFinal, 0) / booksRated;

  // systemDelta and madFromClub vs club rating (book.ratingTotal)
  let systemDeltaSum = 0;
  let madSum = 0;
  let sharedCount = 0;
  for (const r of valid) {
    const book = bookMap.get(r.bookId);
    if (book && book.ratingTotal > 0) {
      systemDeltaSum += r.ratingFinal - book.ratingTotal;
      madSum += Math.abs(r.ratingFinal - book.ratingTotal);
      sharedCount++;
    }
  }
  const systemDelta = sharedCount > 0 ? systemDeltaSum / sharedCount : 0;
  const madFromClub = sharedCount > 0 ? madSum / sharedCount : 0;

  // Per-genre avg delta from personal mean (only genres with ≥4 books rated)
  const genreRatings: Record<string, number[]> = {};
  for (const r of valid) {
    const g = bookMap.get(r.bookId)?.genre;
    if (g) {
      if (!genreRatings[g]) genreRatings[g] = [];
      genreRatings[g].push(r.ratingFinal);
    }
  }
  const genreDeltas = Object.entries(genreRatings)
    .filter(([, rs]) => rs.length >= 4)
    .map(([genre, rs]) => ({
      genre,
      delta: +(rs.reduce((s, v) => s + v, 0) / rs.length - personalAvg).toFixed(3),
      count: rs.length,
    }))
    .sort((a, b) => b.delta - a.delta);

  // Classic vs modern delta from personal mean (only if ≥4 in each group)
  const classicRatings = valid.filter(r => bookMap.get(r.bookId)?.isClassic).map(r => r.ratingFinal);
  const modernRatings = valid.filter(r => { const b = bookMap.get(r.bookId); return b && !b.isClassic; }).map(r => r.ratingFinal);
  const classicAvg = classicRatings.length >= 4 ? classicRatings.reduce((s, v) => s + v, 0) / classicRatings.length : null;
  const modernAvg = modernRatings.length >= 4 ? modernRatings.reduce((s, v) => s + v, 0) / modernRatings.length : null;
  // classicDelta > 0 means classics rated above personal avg
  const classicDelta = classicAvg !== null ? +(classicAvg - personalAvg).toFixed(3)
    : (modernAvg !== null ? +(modernAvg - personalAvg).toFixed(3) * -1 : null);
  // We store: positive = prefers classics, negative = prefers modern

  // Trend delta: avg(2021-2025) - avg(2011-2015), only if ≥4 books in each period
  const early = valid.filter(r => r.yearRead >= 2011 && r.yearRead <= 2015);
  const late = valid.filter(r => r.yearRead >= 2021 && r.yearRead <= 2025);
  const trendDelta = early.length >= 4 && late.length >= 4
    ? +(late.reduce((s, r) => s + r.ratingFinal, 0) / late.length
      - early.reduce((s, r) => s + r.ratingFinal, 0) / early.length).toFixed(3)
    : null;

  // Standard deviation
  const variance = valid.reduce((s, r) => s + (r.ratingFinal - personalAvg) ** 2, 0) / booksRated;
  const stdDev = Math.sqrt(variance);

  return { name, booksRated, personalAvg, systemDelta, genreDeltas, classicDelta, trendDelta, madFromClub, stdDev };
}

function buildProfileLabel(m: PersonMetrics): string {
  if (m.booksRated < CONFIDENCE_MIN_BOOKS) return 'Данных пока мало';
  if (m.systemDelta > 0.5) return 'Щедрый и принимающий взгляд';
  if (m.systemDelta > 0.25) return 'Тёплый читатель с высокой средней';
  if (m.systemDelta < -0.7) return 'Строгий и взыскательный критик';
  if (m.systemDelta < -0.4) return 'Критичный взгляд, высокая планка';
  if (m.madFromClub > 1.5 && Math.abs(m.systemDelta) < 0.5) return 'Самостоятельный вкус, редко совпадает с клубом';
  if (m.madFromClub < 0.8) return 'Голос клубного консенсуса';
  return 'Устойчивый и ровный читатель';
}

function buildProfileDescription(m: PersonMetrics): string {
  if (m.booksRated < CONFIDENCE_MIN_BOOKS) {
    return 'Оценок пока немного, чтобы выстроить полный портрет. Те, что есть, намекают на вкус, но делать выводы рано.';
  }

  const parts: string[] = [];

  // Fragment 1 — reading style
  let f1: string;
  if (m.systemDelta > 0.5) f1 = 'Читает широко и принимает книгу охотно — редко ставит по-настоящему низкие оценки.';
  else if (m.systemDelta > 0.25) f1 = 'Смотрит на книгу доброжелательно, чаще находя в ней достоинства, чем недостатки.';
  else if (m.systemDelta < -0.7) f1 = 'Один из самых строгих голосов клуба — мало что проходит без замечаний.';
  else if (m.systemDelta < -0.4) f1 = 'Читает взыскательно: хорошую книгу нужно заслужить.';
  else f1 = 'Читает вдумчиво, оценивает ровно.';

  if (m.stdDev > 2.0) f1 += ' Вкус с яркими перепадами: одни книги восхищают, другие разочаровывают сильно.';
  else if (m.stdDev < 1.2) f1 += ' Оценки удивительно ровные — редкий диапазон, почти без крайностей.';
  parts.push(f1);

  // Fragment 2 — genre / epoch preference
  const topGenre = m.genreDeltas.find(g => g.delta > 0.5) ?? null;
  const bottomGenre = [...m.genreDeltas].reverse().find(g => g.delta < -0.5) ?? null;
  const f2parts: string[] = [];
  if (topGenre) f2parts.push(`Особенно хорошо воспринимает «${topGenre.genre}».`);
  if (bottomGenre) f2parts.push(`«${bottomGenre.genre}» принимает прохладнее.`);
  if (f2parts.length === 0) {
    if (m.classicDelta !== null && m.classicDelta > 0.5) f2parts.push('Классика отзывается лучше современного.');
    else if (m.classicDelta !== null && m.classicDelta < -0.5) f2parts.push('Современная проза ближе, чем классика.');
  } else {
    if (m.classicDelta !== null && m.classicDelta > 0.5) f2parts.push('Классика отзывается лучше современного.');
    else if (m.classicDelta !== null && m.classicDelta < -0.5) f2parts.push('Современная проза ближе, чем классика.');
  }
  if (f2parts.length > 0) parts.push(f2parts.join(' '));

  // Fragment 3 — trend
  if (m.trendDelta !== null) {
    if (m.trendDelta > 0.4) parts.push('Со временем стала мягче к книгам.');
    else if (m.trendDelta < -0.4) parts.push('Поздние оценки строже, чем ранние.');
  }

  return parts.join(' ');
}

const CONTRAST_DESCRIPTIONS: Record<string, string> = {
  strictest: 'Чаще других снижает оценку там, где клуб прощает слабые места.',
  mostGenerous: 'Принимает книгу щедрее других — нередко видит достоинства там, где клуб колеблется.',
  mostIndependent: 'Оценивает по своему компасу: чаще всего расходится с клубным мнением.',
  mostClubAligned: 'Оценки удивительно совпадают с тем, к чему клуб приходит в итоге.',
};

function buildContrasts(metrics: PersonMetrics[]): ReaderContrast[] {
  const eligible = metrics.filter(m => m.booksRated >= CONFIDENCE_MIN_BOOKS);
  if (eligible.length < 2) return [];

  const bySystemDeltaAsc = [...eligible].sort((a, b) => a.systemDelta - b.systemDelta);
  const strictest = bySystemDeltaAsc[0];
  const mostGenerous = bySystemDeltaAsc[bySystemDeltaAsc.length - 1];

  const usedNames = new Set([strictest.name, mostGenerous.name]);
  const rest = eligible.filter(m => !usedNames.has(m.name));

  const mostIndependent = rest.length > 0
    ? [...rest].sort((a, b) => b.madFromClub - a.madFromClub)[0]
    : eligible.filter(m => m.name !== strictest.name)[0];
  usedNames.add(mostIndependent.name);

  const rest2 = eligible.filter(m => !usedNames.has(m.name));
  const mostClubAligned = rest2.length > 0
    ? [...rest2].sort((a, b) => a.madFromClub - b.madFromClub)[0]
    : eligible.filter(m => m.name !== mostIndependent.name)[0];

  return [
    { kind: 'strictest', name: strictest.name, description: CONTRAST_DESCRIPTIONS.strictest },
    { kind: 'mostGenerous', name: mostGenerous.name, description: CONTRAST_DESCRIPTIONS.mostGenerous },
    { kind: 'mostIndependent', name: mostIndependent.name, description: CONTRAST_DESCRIPTIONS.mostIndependent },
    { kind: 'mostClubAligned', name: mostClubAligned.name, description: CONTRAST_DESCRIPTIONS.mostClubAligned },
  ];
}

/** Compute literary portrait cards + contrast panel for all participants. */
export function readerProfiles(
  ratings: PersonRating[],
  books: Book[]
): { cards: ReaderProfileCard[]; contrasts: ReaderContrast[] } {
  const bookMap = new Map(books.map(b => [b.bookId, b]));
  const names = [...new Set(ratings.filter(r => r.ratingFinal > 0).map(r => r.name))];
  const metrics = names.map(name => computePersonMetrics(name, ratings, bookMap));

  const cards: ReaderProfileCard[] = metrics.map(m => ({
    name: m.name,
    label: buildProfileLabel(m),
    description: buildProfileDescription(m),
    ...(m.booksRated < CONFIDENCE_MIN_BOOKS ? { confidence: 'low' as const } : {}),
  }));

  const contrasts = buildContrasts(metrics);
  return { cards, contrasts };
}

export function recentHeatmap(books: Book[], ratings: PersonRating[]): RecentHeatmap[] {
  const years = [...new Set(books.map(b => b.yearRead))].sort((a, b) => a - b);
  return years.map(year => {
    const yearBooks = books
      .filter(b => b.yearRead === year)
      .sort((a, b) => b.ratingTotal - a.ratingTotal);

    const bookIds = new Set(yearBooks.map(b => b.bookId));
    const yearRatings = ratings.filter(r => bookIds.has(r.bookId));

    const participantSet = new Set(
      yearRatings.filter(r => r.ratingFinal > 0).map(r => r.name)
    );
    const participants = [...participantSet].sort((a, b) => a.localeCompare(b, 'ru'));

    const heatmapBooks: HeatmapBook[] = yearBooks.map(book => {
      const ratingMap: Record<string, number> = {};
      for (const p of participants) {
        const r = yearRatings.find(x => x.bookId === book.bookId && x.name === p);
        ratingMap[p] = r?.ratingFinal ?? 0;
      }
      return {
        bookId: book.bookId,
        title: book.title,
        author: book.author,
        genre: book.genre,
        country: book.country,
        ratingTotal: book.ratingTotal,
        ratings: ratingMap,
      };
    });

    return { year, participants, books: heatmapBooks };
  });
}
