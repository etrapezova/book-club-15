import { useState, useEffect } from 'react';
import type { Participant, ParticipantsData } from '../types/data';

const DATA_URL = import.meta.env.BASE_URL + 'data/participants.json';

function parseYears(years: string): { yearStart: number; yearEnd: number } {
  const parts = years.replace('–', '-').split('-');
  return {
    yearStart: parseInt(parts[0]?.trim() ?? '0') || 0,
    yearEnd: parseInt(parts[1]?.trim() ?? '0') || 0,
  };
}

export function useParticipants() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(DATA_URL)
      .then(r => r.json())
      .then((data: ParticipantsData) => {
        const founderSet = new Set(data.founders);
        const parsed: Participant[] = data.participants.map(p => ({
          name: p.name,
          years: p.years,
          ...parseYears(p.years),
          isFounder: founderSet.has(p.name),
          description: p.description,
        }));
        setParticipants(parsed);
        setLoading(false);
      })
      .catch(err => {
        setError(String(err));
        setLoading(false);
      });
  }, []);

  return { participants, loading, error };
}
