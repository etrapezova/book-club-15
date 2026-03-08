import { useState, useEffect } from 'react';
import styles from './Nav.module.css';

const NAV_LINKS = [
  { href: '#stats', label: 'Общее' },
  { href: '#analytics', label: 'Аналитика' },
  { href: '#top30', label: 'Топ-15' },
  { href: '#recent', label: 'Все годы' },
  { href: '#participants', label: 'Участницы' },
  { href: '#gallery', label: 'Галерея' },
  { href: '#quiz', label: 'Викторина' },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = NAV_LINKS.map(l => l.href.slice(1));
    const observers: IntersectionObserver[] = [];

    sectionIds.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveId(id);
        },
        { rootMargin: '-50% 0px -45% 0px' }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach(o => o.disconnect());
  }, []);

  return (
    <header className={`${styles.nav} ${scrolled ? styles.scrolled : ''}`}>
      <div className={`container ${styles.inner}`}>
        <a href="#" className={styles.logo} aria-label="Литературный кружок — главная">
          ЛК
        </a>
        <nav aria-label="Основная навигация">
          <ul className={styles.links}>
            {NAV_LINKS.map(({ href, label }) => (
              <li key={href}>
                <a
                  href={href}
                  className={`${styles.link} ${activeId === href.slice(1) ? styles.active : ''}`}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
