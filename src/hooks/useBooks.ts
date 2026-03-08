import { useState, useEffect } from 'react';
import Papa from 'papaparse';
import type { Book } from '../types/data';

const DATA_URL = import.meta.env.BASE_URL + 'data/books.csv';

export function useBooks() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Papa.parse<Record<string, string>>(DATA_URL, {
      download: true,
      header: true,
      delimiter: ';',
      skipEmptyLines: true,
      complete(results) {
        const parsed: Book[] = results.data.map(row => {
          const yearPublished = parseInt(row['Год издания'] ?? '0') || 0;
          const ratingRaw = row['Общий рейтинг'] ?? '';
          const ratingByYearRaw = row['Рейтинг_по_годам'] ?? '';
          const rating10Raw = row['Рейтинг_10_лет'] ?? '';
          return {
            yearRead: parseInt(row['Год прочтения'] ?? '0') || 0,
            title: (row['Название книги'] ?? '').trim(),
            author: (row['Автор'] ?? '').trim(),
            rating10years: rating10Raw ? parseFloat(rating10Raw) : null,
            ratingByYear: ratingByYearRaw ? parseFloat(ratingByYearRaw) : null,
            ratingTotal: ratingRaw ? parseFloat(ratingRaw) : 0,
            bookId: (row['book_id'] ?? '').trim(),
            genre: (row['Жанр'] ?? '').trim(),
            yearPublished,
            country: (row['Страна'] ?? '').trim(),
            avgPages: parseInt(row['Средний объем (стр.)'] ?? '0') || 0,
            pageSource: (row['Источник страниц'] ?? '').trim(),
            isClassic: yearPublished > 0 && yearPublished < 1970,
          };
        });
        setBooks(parsed.filter(b => b.title));
        setLoading(false);
      },
      error(err) {
        setError(err.message);
        setLoading(false);
      },
    });
  }, []);

  return { books, loading, error };
}
