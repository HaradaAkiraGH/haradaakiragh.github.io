import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, Users } from 'lucide-react';
import { BackgroundFX } from '../components/layout/BackgroundFX';
import { SignalBackdrop, SignalLost } from '../components/notFound/SignalLost';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useMotionDisabled } from '../utils/motion';
import '../components/notFound/signalLost.css';

export function NotFoundPage() {
  useDocumentMeta({
    title: '404 — Сигнал потерян',
    description: 'Страница не найдена. Вернитесь на главную или в каталог резонаторов.',
  });
  const navigate = useNavigate();
  const moving = !useMotionDisabled();

  useEffect(() => {
    function leave(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented && !event.isComposing && !event.repeat) {
        navigate('/home');
      }
    }
    window.addEventListener('keydown', leave);
    return () => window.removeEventListener('keydown', leave);
  }, [navigate]);

  return (
    <main className="stellar-ui signal-page" data-moving={moving}>
      <BackgroundFX />
      <SignalBackdrop />
      <section className="signal-stage" aria-label="Ошибка 404">
        <SignalLost moving={moving} />
        <h2 className="signal-title">Координаты не найдены</h2>
        <p className="signal-copy">
          Эта страница вышла за пределы орбиты Соларис-3 или была перемещена.
        </p>
        <nav aria-label="Вернуться к сайту" className="signal-actions">
          <Link to="/home" className="ui-primary focus-ring">
            <Home size={16} /> На главную
          </Link>
          <Link to="/characters" className="ui-secondary focus-ring">
            <Users size={16} /> К персонажам
          </Link>
        </nav>
        <p className="signal-hint">Нажмите Esc, чтобы вернуться на главную</p>
      </section>
    </main>
  );
}
