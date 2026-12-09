import { useEffect, useState } from 'react';
import { HeroSpotlight } from '../components/home/HeroSpotlight';
import { HomeTilesGrid } from '../components/home/HomeTilesGrid';
import { ProfileOverviewCard } from '../components/home/ProfileOverviewCard';
import { CHARACTERS } from '../data/characters';
import { MAP_MARKERS } from '../data/map';
import { useAuth } from '../hooks/useAuth';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { getHomeTiles, initAdminRuntimeSync } from '../utils/adminStorage';
import { getCachedLuckSummary } from '../utils/pullMatch';
import '../components/home/homeGlass.css';

export const HomePage = () => {
  useDocumentMeta({
    title: 'Главная — Stellar Wiki · Энциклопедия Wuthering Waves',
    description:
      'Энциклопедия Wuthering Waves: резонаторы, трекер круток, интерактивная карта, бестиарий и оценщик Эхо.',
  });

  const { user } = useAuth();
  const [collected] = useLocalStorage<string[]>('ww_map_collected', []);
  const [tiles, setTiles] = useState(getHomeTiles);
  const [luck] = useState(getCachedLuckSummary);

  useEffect(() => {
    let mounted = true;
    void initAdminRuntimeSync().then(() => {
      if (mounted) setTiles(getHomeTiles());
    });
    return () => { mounted = false; };
  }, []);

  const mapPercent = Math.round((collected.length / Math.max(1, MAP_MARKERS.length)) * 100);

  return (
    <div className="home-glass space-y-6 pb-5">
      <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,1.9fr)_minmax(15rem,1fr)] xl:grid-cols-[minmax(0,2.25fr)_minmax(18rem,1fr)]">
        <HeroSpotlight />
        <ProfileOverviewCard
          characterCount={CHARACTERS.length}
          luck={luck}
          isAdmin={user?.role === 'admin'}
          nickname={user?.nickname}
          mapPercent={mapPercent}
        />
      </div>
      <HomeTilesGrid
        tiles={tiles}
        characterCount={CHARACTERS.length}
        totalPulls={luck?.totalPulls}
        mapPercent={mapPercent}
      />
    </div>
  );
};

export default HomePage;
