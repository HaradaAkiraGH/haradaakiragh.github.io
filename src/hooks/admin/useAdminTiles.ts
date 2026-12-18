import { useRef, useState } from 'react';
import { apiSaveCharacterOverride, apiDeleteCharacterOverride } from '../../utils/api';
import {
  getHomeTiles,
  saveHomeTiles,
  resetHomeTiles,
  HomeTileItem,
  HOME_TILES_CLOUD_ID,
} from '../../utils/adminStorage';
import { compressImage } from '../../utils/adminImage';
import type { AdminActions } from './types';

export function useAdminTiles({ token, notify, setBusy }: AdminActions) {
  const [homeTiles, setHomeTilesState] = useState<HomeTileItem[]>(() =>
    getHomeTiles(),
  );
  const tileFileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingTileIdx, setUploadingTileIdx] = useState<number | null>(null);

  const handleAddHomeTile = () => {
    const newTile: HomeTileItem = {
      id: `tile-${Date.now()}`,
      title: 'Новая панелька раздела',
      badge: 'РАЗДЕЛ СОЛАРИС-3',
      description: 'Описание раздела или инструмента, которое будет отображаться на Главной странице.',
      path: '/characters',
      image: `${import.meta.env.BASE_URL}images/Camellya_Card.webp`,
      imagePosX: 50,
      imagePosY: 25,
      imageScale: 105,
    };
    setHomeTilesState((prev) => [...prev, newTile]);
  };

  const handleUpdateHomeTile = (idx: number, patch: Partial<HomeTileItem>) => {
    setHomeTilesState((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    );
  };

  const handleMoveHomeTile = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= homeTiles.length) return;
    const copy = [...homeTiles];
    const tmp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = tmp;
    setHomeTilesState(copy);
  };

  const handleDeleteHomeTile = (idx: number) => {
    setHomeTilesState((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleUploadHomeTileImage = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file || uploadingTileIdx === null) return;
    try {
      const dataUrl = await compressImage(file, 960, 640);
      handleUpdateHomeTile(uploadingTileIdx, { image: dataUrl });
    } catch {
      notify('err', 'Не удалось загрузить картинку для плитки');
    } finally {
      setUploadingTileIdx(null);
      e.target.value = '';
    }
  };

  const handleSaveAllHomeTiles = async () => {
    const invalid = homeTiles.findIndex(tile => !tile.title.trim() || !tile.path.startsWith('/') || tile.path.startsWith('//') || tile.path.includes('\\'));
    if (invalid >= 0) {
      notify('err', 'Плитка №' + (invalid + 1) + ': укажите название и внутренний путь, например /characters.');
      return;
    }
    setBusy(true);
    try {
      saveHomeTiles(homeTiles);
      if (token) {
        await apiSaveCharacterOverride(token, HOME_TILES_CLOUD_ID, {
          tiles: homeTiles,
          updatedAt: new Date().toISOString(),
        });
      }
      notify(
        'ok',
        `Все ${homeTiles.length} плиток Главной страницы успешно сохранены и обновлены!`,
      );
    } catch (e: any) {
      notify(
        'err',
        e instanceof Error
          ? `Сохранено локально, ошибка облака: ${e.message}`
          : 'Ошибка сохранения плиток',
      );
    } finally {
      setBusy(false);
    }
  };

  const handleResetAllHomeTiles = async () => {
    if (!window.confirm('Вернуть стандартные 6 плиток Главной страницы?')) return;
    const defaults = resetHomeTiles();
    setHomeTilesState(defaults);
    if (token) {
      await apiDeleteCharacterOverride(token, HOME_TILES_CLOUD_ID).catch(
        () => {},
      );
    }
    notify('ok', 'Плитки Главной страницы сброшены к стандартным');
  };

  return {
    homeTiles,
    setHomeTilesState,
    tileFileInputRef,
    setUploadingTileIdx,
    handleAddHomeTile,
    handleUpdateHomeTile,
    handleMoveHomeTile,
    handleDeleteHomeTile,
    handleUploadHomeTileImage,
    handleSaveAllHomeTiles,
    handleResetAllHomeTiles,
  };
}

export type TilesModel = ReturnType<typeof useAdminTiles>;
