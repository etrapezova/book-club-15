export interface Book {
  yearRead: number;
  title: string;
  author: string;
  rating10years: number | null;
  ratingByYear: number | null;
  ratingTotal: number;
  bookId: string;
  genre: string;
  yearPublished: number;
  country: string;
  avgPages: number;
  pageSource: string;
  isClassic: boolean; // yearPublished < 1970
}

export interface PersonRating {
  yearRead: number;
  name: string;
  title: string;
  author: string;
  ratingByYear: number | null;
  rating10years: number | null;
  ratingFinal: number;
  bookId: string;
}

export interface Participant {
  name: string;
  years: string;
  yearStart: number;
  yearEnd: number;
  isFounder: boolean;
  description?: string;
}

export interface ParticipantsData {
  founders: string[];
  participants: Array<{ name: string; years: string; description?: string }>;
}

// ── Derived analytics types ──

export interface YearlyCount {
  year: number;
  count: number;
}

export interface YearlyData {
  year: number;
  count: number;
  books: Book[]; // in original CSV order
}

export interface CountryCount {
  country: string;
  count: number;
}

export interface GenreCount {
  genre: string;
  count: number;
}

export interface ClassicSplit {
  classic: number;
  modern: number;
}

export interface BookMini {
  title: string;
  author: string;
  country: string;
  yearPublished: number;
  genre: string;
}

export interface PersonStats {
  name: string;
  avgRating: number;
  booksRated: number;
  topBook: Book | null;
  lowestRating: number;
  highestRating: number;
  ratings: PersonRating[];
  tenBooks: BookMini[];
  lowBooks: (BookMini & { rating: number })[];
  favoriteGenre: string;
  favoriteGenreAvg: number;
  favoriteCountry: string;
  favoriteCountryAvg: number;
  favoriteEpoch: string;
  favoriteEpochAvg: number;
  ratingStdDev: number;
  trendByPeriod: { label: string; avg: number }[];
  closestMatch: { name: string; mad: number; sharedBooks: number } | null;
}

export interface InterestingFact {
  label: string;
  value: string;
  note?: string;
}

// ── New Analytics types (Этап 2) ──

export interface GenreStats {
  genre: string;
  count: number;
  avgRating: number;
}

export interface AgeGroupStats {
  label: string;
  count: number;
  avgRating: number;
}

export interface PageBucketStats {
  label: string;
  count: number;
  avgRating: number;
}

export interface YearlyDataFull {
  year: number;
  count: number;
  books: Book[];
  avgRating: number;
  classicPct: number; // 0–100
}

export interface BookConsensus {
  title: string;
  author: string;
  mean: number;
  std: number;
  nRaters: number;
}

// ── Reader Portrait types (Этап 4) ──

export interface ReaderProfileCard {
  name: string;
  label: string;       // одна строка: литературный характер
  description: string; // 2–3 коротких предложения без цифр
  confidence?: 'low';  // если книг < 20 — портрет фрагментарный
}

export interface ReaderContrast {
  kind: 'strictest' | 'mostGenerous' | 'mostIndependent' | 'mostClubAligned';
  name: string;
  description: string;
}
