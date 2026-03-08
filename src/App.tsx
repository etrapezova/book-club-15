import { useBooks } from './hooks/useBooks';
import { useRatings } from './hooks/useRatings';
import { useParticipants } from './hooks/useParticipants';
import { Nav } from './components/Nav/Nav';
import { Hero } from './components/Hero/Hero';
import { Stats } from './components/Stats/Stats';
import { Analytics } from './components/Analytics/Analytics';
import { Top30 } from './components/Top30/Top30';
import { Recent } from './components/Recent/Recent';
import { Participants } from './components/Participants/Participants';
import { Gallery } from './components/Gallery/Gallery';
import { Quiz } from './components/Quiz/Quiz';
import { Footer } from './components/Footer/Footer';
import './styles/global.css';

export default function App() {
  const { books, loading: booksLoading } = useBooks();
  const { ratings, loading: ratingsLoading } = useRatings();
  const { participants, loading: participantsLoading } = useParticipants();

  const loading = booksLoading || ratingsLoading || participantsLoading;

  if (loading) {
    return (
      <div className="loading-screen">
        <span>загрузка данных…</span>
      </div>
    );
  }

  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Stats books={books} participants={participants} />
        <Analytics books={books} ratings={ratings} />
        <Top30 books={books} ratings={ratings} />
        <Recent books={books} ratings={ratings} />
        <Participants books={books} ratings={ratings} participants={participants} />
        <Gallery />
        <Quiz />
      </main>
      <Footer books={books} participants={participants} />
    </>
  );
}
