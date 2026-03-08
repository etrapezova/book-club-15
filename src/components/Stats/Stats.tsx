import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Book, Participant } from '../../types/data';
import { totalPages } from '../../utils/analytics';
import { useCountUp } from '../../hooks/useCountUp';
import { SectionLabel } from '../shared/SectionLabel';
import styles from './Stats.module.css';

type Seg = { t: string; u?: true };

const MANIFEST_PARAGRAPHS: Seg[][] = [
  [
    { t: 'Люди и время', u: true },
  ],
  [
    { t: 'Литературный кружок основывается на прочных взаимоотношениях участников, проверенных временем. Мы придаем особое значение процессу чтения, рассматривая его не только как увлечение, но и как неотъемлемую составляющую нашей жизни. Через литературные произведения мы лучше узнаем друг друга, а через друг друга — обогащаем содержание книг.' },
  ],
  [
    { t: 'Открытость и свобода выбора', u: true },
  ],
  [
    { t: 'Мы предоставляем каждому участнику свободу в выборе литературных эпох, жанров и стран для изучения. Любая литературная форма имеет право на прочтение, если она представляется значимой хотя бы одному из нас. Каждый член клуба имеет возможность предложить для обсуждения книгу и открыто поделиться своим мнением.' },
  ],
  [
    { t: 'Несогласие как ценность', u: true },
  ],
  [
    { t: 'Мы признаем и поддерживаем наличие различных точек зрения, не стремясь к достижению единообразия мнений. Дискуссии и полемика являются неотъемлемой частью нашего сообщества. Мы стремимся прожить не только другую жизнь через книгу, но и увидеть другой угол зрения на произведения.' },
  ],
];

function paraLen(segs: Seg[]) {
  return segs.reduce((sum, s) => sum + s.t.length, 0);
}

function renderSegs(segs: Seg[], revealed: number, uClass: string) {
  let remaining = revealed;
  const nodes: ReactNode[] = [];
  for (let i = 0; i < segs.length; i++) {
    if (remaining <= 0) break;
    const seg = segs[i];
    const visible = seg.t.slice(0, remaining);
    remaining -= seg.t.length;
    nodes.push(
      seg.u
        ? <span key={i} className={uClass}>{visible}</span>
        : <span key={i}>{visible}</span>
    );
  }
  return nodes;
}

interface Props {
  books: Book[];
  participants: Participant[];
}

interface StatItemProps {
  num: number;
  prefix?: string;
  suffix?: string;
  label: string;
  note: string;
  triggered: boolean;
  duration?: number;
}

function StatItem({ num, prefix = '', suffix = '', label, note, triggered, duration = 1400 }: StatItemProps) {
  const value = useCountUp(num, duration, triggered);
  return (
    <div className={styles.item}>
      <p className={styles.label}>{label}</p>
      <p className={styles.num} aria-label={`${prefix}${num}${suffix} ${label}`}>
        {prefix}{value.toLocaleString('ru-RU')}{suffix}
      </p>
      <p className={styles.note}>{note}</p>
    </div>
  );
}

export function Stats({ books, participants }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [triggered, setTriggered] = useState(false);
  const [paraIndex, setParaIndex] = useState(MANIFEST_PARAGRAPHS.length - 1);
  const [charIndex, setCharIndex] = useState(0);

  // Typewriter effect for manifesto
  useEffect(() => {
    if (!triggered) return;
    if (paraIndex >= MANIFEST_PARAGRAPHS.length) return;

    const currentPara = MANIFEST_PARAGRAPHS[paraIndex];
    const totalLen = paraLen(currentPara);
    if (charIndex >= totalLen) {
      const t = setTimeout(() => {
        setParaIndex(p => p + 1);
        setCharIndex(0);
      }, 400);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setCharIndex(c => c + 1), 20);
    return () => clearTimeout(t);
  }, [triggered, paraIndex, charIndex]);

  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTriggered(true);
          obs.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  const booksCount = books.length || 183;
  const authorsCount = books.length > 0 ? new Set(books.map(b => b.author)).size : 150;
  const participantsCount = participants.length || 9;
  const pagesCount = books.length > 0 ? Math.round(totalPages(books) / 1000) * 1000 : 79000;
  const meetingHours = Math.round(booksCount * 3 / 50) * 50;
  const readingHours = Math.round(pagesCount * 1.2 / 60 / 100) * 100;

  return (
    <section id="stats" ref={ref} className={`section ${styles.stats}`} aria-labelledby="stats-heading">
      <div className="container">
        <h2 id="stats-heading" className="visually-hidden">Общее о клубе</h2>
        <SectionLabel number="01" text="Общее" />

        <div className={styles.grid}>
          <StatItem
            num={participantsCount}
            label="Участниц"
            note="из 3 стран"
            triggered={triggered}
            duration={600}
          />
          <StatItem
            num={authorsCount}
            label="Авторов"
            note="из 20 стран"
            triggered={triggered}
            duration={1200}
          />
          <StatItem
            num={booksCount}
            label="Книг"
            note={`~${meetingHours} часов встреч`}
            triggered={triggered}
            duration={1600}
          />
          <StatItem
            num={pagesCount}
            prefix="~"
            label="Страниц"
            note={`≈${readingHours.toLocaleString('ru-RU')} часов чтения`}
            triggered={triggered}
            duration={2000}
          />
        </div>

        <div className={styles.manifesto}>

          {/* Running head */}
          <div className={styles.manifestoHead}>
            <div className={styles.manifestoKicker}>
              <span className={styles.manifestoAccentDot} aria-hidden="true" />
              <span className={styles.manifestoKickerText}>Манифест кружка</span>
            </div>
            <span className={styles.manifestoFolioText}>ФЕВРАЛЬ 2026</span>
          </div>

          <hr className={styles.manifestoRule} />

          {/* Typewriter body */}
          <div className={styles.manifestoBody}>
            {MANIFEST_PARAGRAPHS.map((segs, i) => {
              if (!triggered) return null;
              const isActive = i === paraIndex;
              const isDone = i < paraIndex;
              const revealed = isDone ? paraLen(segs) : isActive ? charIndex : 0;
              const totalLen = paraLen(segs);
              return (
                <p key={i} className={styles.manifestoPara}>
                  {renderSegs(segs, revealed, styles.manifestoUnderline)}
                  {isActive && charIndex < totalLen && (
                    <span className={styles.cursor} aria-hidden="true">█</span>
                  )}
                </p>
              );
            })}
            {paraIndex >= MANIFEST_PARAGRAPHS.length && (
              <p className={styles.manifestoDots} aria-hidden="true">
                <span>.</span><span>.</span><span>.</span>
              </p>
            )}
          </div>

          {/* Endmark */}
          <p className={styles.manifestoEndmark} aria-hidden="true">— ■ —</p>

        </div>
      </div>
    </section>
  );
}
