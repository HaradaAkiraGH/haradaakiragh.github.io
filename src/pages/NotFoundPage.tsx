import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Flight } from '../components/notFound/Flight';
import { Petals } from '../components/notFound/Petals';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useMotionDisabled } from '../utils/motion';
import '../components/notFound/scene.css';

export function NotFoundPage() {
  useDocumentMeta({ title: '404', description: 'Страница не найдена.' });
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
    <main className="stellar-ui missing-scene" data-moving={moving}>
      <div className="missing-stage">
        <Flight moving={moving} />
        <h1 className="missing-number">
          <Link to="/home" aria-label="404 — вернуться на главную">
            <span>4</span><span>0</span><span>4</span>
          </Link>
        </h1>
        <Petals />
      </div>
    </main>
  );
}
