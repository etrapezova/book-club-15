import { useState, useEffect } from 'react';
import Papa from 'papaparse';
import type { PersonRating } from '../types/data';

const DATA_URL = import.meta.env.BASE_URL + 'data/ratings.csv';

export function useRatings() {
  const [ratings, setRatings] = useState<PersonRating[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Papa.parse<Record<string, string>>(DATA_URL, {
      download: true,
      header: true,
      delimiter: ';',
      skipEmptyLines: true,
      complete(results) {
        const parsed: PersonRating[] = results.data.map(row => {
          const byYearRaw = row['Рейтинг_по_годам'] ?? '';
          const ten = row['Рейтинг_10_лет'] ?? '';
          const final = row['Рейтинг_итог'] ?? '';
          return {
            yearRead: parseInt(row['Год прочтения'] ?? '0') || 0,
            name: (row['Имя'] ?? '').trim(),
            title: (row['Название книги'] ?? '').trim(),
            author: (row['Автор'] ?? '').trim(),
            ratingByYear: byYearRaw ? parseFloat(byYearRaw) : null,
            rating10years: ten ? parseFloat(ten) : null,
            ratingFinal: final ? parseFloat(final) : 0,
            bookId: (row['book_id'] ?? '').trim(),
          };
        });
        setRatings(parsed.filter(r => r.name));
        setLoading(false);
      },
      error(err) {
        setError(err.message);
        setLoading(false);
      },
    });
  }, []);

  return { ratings, loading, error };
}
