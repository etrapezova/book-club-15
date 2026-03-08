/**
 * merge-books.js
 * Берёт жанр и объём страниц из корневого UPDATED CSV,
 * обновляет books.csv (сохраняя рейтинги и прочие поля без изменений).
 * Запуск: node site/scripts/merge-books.js  (из корня проекта)
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const UPDATED_PATH = path.join(ROOT, '1.Books_and_raitings_2011_2026_UPDATED.csv');
const BOOKS_PATH = path.join(ROOT, 'site', 'public', 'data', 'books.csv');

function parseCSV(filePath) {
  const raw = fs.readFileSync(filePath, 'utf-8').replace(/^\uFEFF/, ''); // strip BOM
  const lines = raw.split(/\r?\n/).filter(l => l.trim());
  const headers = lines[0].split(';');
  return {
    headers,
    rows: lines.slice(1).map(line => {
      const cells = line.split(';');
      const obj = {};
      headers.forEach((h, i) => { obj[h] = cells[i] ?? ''; });
      return obj;
    }),
  };
}

// 1. Читаем UPDATED — источник жанров и страниц
const updated = parseCSV(UPDATED_PATH);
const updatedMap = new Map(); // book_id → { genre, avgPages }
for (const row of updated.rows) {
  const id = (row['book_id'] ?? '').trim();
  if (id) {
    updatedMap.set(id, {
      genre: (row['Жанр'] ?? '').trim(),
      avgPages: (row['Средний объем (стр.)'] ?? '').trim(),
    });
  }
}

// 2. Читаем books.csv — источник рейтингов и пр.
const books = parseCSV(BOOKS_PATH);
let updatedCount = 0;
let notFound = [];

for (const row of books.rows) {
  const id = (row['book_id'] ?? '').trim();
  const info = updatedMap.get(id);
  if (info) {
    row['Жанр'] = info.genre;
    row['Средний объем (стр.)'] = info.avgPages;
    updatedCount++;
  } else {
    notFound.push(id || row['Название книги']);
  }
}

// 3. Записываем обратно
const outLines = [books.headers.join(';')];
for (const row of books.rows) {
  outLines.push(books.headers.map(h => row[h] ?? '').join(';'));
}
fs.writeFileSync(BOOKS_PATH, outLines.join('\r\n'), 'utf-8');

console.log(`\nОбновлено строк: ${updatedCount} из ${books.rows.length}`);
if (notFound.length) {
  console.log(`Не найдено в UPDATED (book_id): ${notFound.join(', ')}`);
}

// 4. Статистика жанров и страниц
const genreCounts = {};
let totalPages = 0;
for (const row of books.rows) {
  const g = row['Жанр'];
  if (g) genreCounts[g] = (genreCounts[g] ?? 0) + 1;
  totalPages += parseInt(row['Средний объем (стр.)'] ?? '0') || 0;
}

const sorted = Object.entries(genreCounts).sort((a, b) => b[1] - a[1]);
console.log('\n=== ТОП-10 жанров (новый books.csv) ===');
sorted.slice(0, 10).forEach(([g, c]) => console.log(`  ${c.toString().padStart(3)}  ${g}`));
console.log(`\n=== Суммарный объём страниц: ${totalPages} ===`);
console.log(`    (~${Math.round(totalPages / 1000) * 1000} после округления до тысяч)\n`);
