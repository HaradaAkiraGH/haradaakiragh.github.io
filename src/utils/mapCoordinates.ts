import * as L from 'leaflet';

// Кастомная CRS: масштаб привязан к 12-му зуму сервера
export const GameCRS: any = {
  ...L.CRS.Simple,
  scale: (zoom: number) => 256 * Math.pow(2, zoom - 12),
  zoom: (scale: number) => Math.log2(scale / 256) + 12,
};

// Границы Хуанлуна в тайлах 12-го зума
export const huanglongBounds: [[number, number], [number, number]] = [
  [-6, -6],
  [6, 6],
];
