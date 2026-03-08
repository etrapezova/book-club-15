import { useState } from 'react';
import type { Book, PersonRating, Participant, PersonStats } from '../../types/data';
import { SectionLabel } from '../shared/SectionLabel';
import { personStats, getPersonJournal, readerProfiles } from '../../utils/analytics';
import { ParticipantJournal } from './ParticipantJournal';
import styles from './Participants.module.css';

const EXCLUDE = 'Аня К.';

const CONTRAST_LABELS: Record<string, string> = {
  strictest: 'Самая строгая',
  mostGenerous: 'Самая щедрая',
  mostIndependent: 'Независимый вкус',
  mostClubAligned: 'Ближе всего к клубу',
};

interface Props {
  books: Book[];
  ratings: PersonRating[];
  participants: Participant[];
}

export function Participants({ books, ratings }: Props) {
  const [selectedPerson, setSelectedPerson] = useState<PersonStats | null>(null);

  const filteredRatings = ratings.filter(r => r.name !== EXCLUDE);

  const stats = personStats(filteredRatings, books);
  const { cards, contrasts } = readerProfiles(filteredRatings, books);

  const sortedCards = [...cards].sort((a, b) => a.name.localeCompare(b.name, 'ru'));

  return (
    <section id="participants" className={`section ${styles.participants}`} aria-labelledby="participants-heading">
      <div className="container">
        <SectionLabel number="05" text="Участницы" />
        <h2 id="participants-heading" className={styles.title}>
          Читательский портрет
        </h2>

        <ul className={styles.profileGrid}>
          {sortedCards.map(card => {
            const personStat = stats.find(s => s.name === card.name) ?? null;
            return (
              <li key={card.name} className={styles.profileCard}>
                {personStat ? (
                  <button
                    className={styles.nameBtn}
                    onClick={() => setSelectedPerson(personStat)}
                    title="Открыть журнал чтения"
                  >
                    <span className={styles.nameBtnText}>{card.name}</span>
                    <span className={styles.nameArrow}>→</span>
                  </button>
                ) : (
                  <span className={styles.namePlain}>{card.name}</span>
                )}
                <p className={styles.cardLabel}>{card.label}</p>
                <p className={styles.cardDesc}>{card.description}</p>
                {card.confidence === 'low' && (
                  <span className={styles.lowBadge}>мало данных</span>
                )}
              </li>
            );
          })}
        </ul>

        {contrasts.length > 0 && (
          <div className={styles.contrastPanel}>
            {contrasts.map(c => (
              <div key={c.kind} className={styles.contrastItem}>
                <span className={styles.contrastRole}>{CONTRAST_LABELS[c.kind]}</span>
                <p className={styles.contrastName}>{c.name}</p>
                <p className={styles.contrastDesc}>{c.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedPerson && (
        <ParticipantJournal
          person={selectedPerson}
          journal={getPersonJournal(selectedPerson.name, filteredRatings, books)}
          onClose={() => setSelectedPerson(null)}
        />
      )}
    </section>
  );
}
