import { useState } from 'react';
import { QUIZ_QUESTIONS } from '../../utils/quiz';
import { SectionLabel } from '../shared/SectionLabel';
import styles from './Quiz.module.css';

type Phase = 'idle' | 'playing' | 'done';

export function Quiz() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const question = QUIZ_QUESTIONS[currentQ];
  const isAnswered = selected !== null;
  const isCorrect = selected === question?.correctIndex;

  function start() {
    setPhase('playing');
    setCurrentQ(0);
    setSelected(null);
    setScore(0);
  }

  function handleSelect(idx: number) {
    if (isAnswered) return;
    setSelected(idx);
    if (idx === question.correctIndex) setScore(s => s + 1);
  }

  function next() {
    if (currentQ + 1 >= QUIZ_QUESTIONS.length) {
      setPhase('done');
    } else {
      setCurrentQ(q => q + 1);
      setSelected(null);
    }
  }

  function doneMessage(s: number) {
    if (s === 10) return 'Идеальный результат! Вы знаете наш клуб лучше всех.';
    if (s >= 7) return 'Отличный результат! Вы настоящий знаток клуба.';
    if (s >= 4) return 'Неплохо! Но кое-что ещё можно изучить.';
    return 'Стоит почитать историю клуба ещё раз.';
  }

  return (
    <section id="quiz" className={`section ${styles.quiz}`} aria-labelledby="quiz-heading">
      <div className="container">
        <SectionLabel number="07" text="Викторина" />
        <h2 id="quiz-heading" className={styles.title}>
          Знаете ли вы наш клуб?
        </h2>
        <p className={styles.intro}>
          10 вопросов по 15 годам чтения. Все ответы — в наших данных.
        </p>

        {/* Idle */}
        {phase === 'idle' && (
          <div className={styles.idleBlock}>
            <button className={styles.startBtn} onClick={start}>
              Начать викторину
            </button>
          </div>
        )}

        {/* Playing */}
        {phase === 'playing' && question && (
          <div className={styles.questionBlock}>
            <div className={styles.progress}>
              <span className={styles.progressNum}>{currentQ + 1}</span>
              <span className={styles.progressSep}> / {QUIZ_QUESTIONS.length}</span>
            </div>

            <p className={styles.question}>{question.question}</p>

            <ul className={styles.options}>
              {question.options.map((opt, idx) => {
                let cls = styles.option;
                if (isAnswered) {
                  if (idx === question.correctIndex) cls = `${styles.option} ${styles.optionCorrect}`;
                  else if (idx === selected) cls = `${styles.option} ${styles.optionWrong}`;
                }
                return (
                  <li key={idx}>
                    <button
                      className={cls}
                      onClick={() => handleSelect(idx)}
                      disabled={isAnswered}
                    >
                      <span className={styles.optLetter}>
                        {String.fromCharCode(65 + idx)}
                      </span>
                      {opt}
                    </button>
                  </li>
                );
              })}
            </ul>

            {isAnswered && (
              <div className={styles.factBlock}>
                <p className={isCorrect ? styles.factResultOk : styles.factResultErr}>
                  {isCorrect ? 'Верно!' : 'Неверно'}
                </p>
                <p className={styles.factText}>{question.fact}</p>
                <button className={styles.nextBtn} onClick={next}>
                  {currentQ + 1 < QUIZ_QUESTIONS.length ? 'Следующий вопрос →' : 'Результат →'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Done */}
        {phase === 'done' && (
          <div className={styles.doneBlock}>
            <p className="label">Результат</p>
            <div className={styles.doneScore}>
              <span className={styles.doneNum}>{score}</span>
              <span className={styles.doneTotal}>/ {QUIZ_QUESTIONS.length}</span>
            </div>
            <p className={styles.doneMsg}>{doneMessage(score)}</p>
            <button className={styles.startBtn} onClick={start}>
              Сыграть снова
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
