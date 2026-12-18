import { Link } from 'react-router-dom';
import { Home, Radio, Users } from 'lucide-react';
import { ImagePlaceholder } from '../components/ui/ImagePlaceholder';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import '../components/editorial/editorial.css';

export const NotFoundPage = () => {
  useDocumentMeta({ title: '404', description: 'Страница не найдена. Вернитесь на главную или в каталог резонаторов.' });
  return <section className="observatory-missing mx-auto my-6 max-w-3xl rounded-3xl p-6 sm:my-14 sm:p-10">
    <p className="editorial-kicker"><Radio size={16}/> Обсерватория Соларис-3</p>
    <div className="mt-6 grid items-center gap-5 sm:grid-cols-[1fr,8rem]">
      <div><p className="text-6xl font-extrabold tracking-tighter text-white">404</p>
        <h1 className="mt-3 text-2xl font-bold text-white">Координаты не найдены</h1>
        <p className="mt-2 text-gray-200 leading-relaxed">Похоже, Камеллия спрятала эту страницу. На главной и в каталоге связь по-прежнему есть.</p></div>
      <ImagePlaceholder id="camellya" initials="Ca" element="Havoc" className="hidden sm:block aspect-[3/4] rounded-2xl border border-white/20" />
    </div>
    <nav aria-label="Вернуться к сайту" className="mt-6 flex flex-wrap gap-2">
      <Link to="/home" className="ui-primary focus-ring"><Home size={16}/> На главную</Link>
      <Link to="/characters" className="ui-secondary focus-ring"><Users size={16}/> К персонажам</Link>
    </nav>
  </section>;
};
