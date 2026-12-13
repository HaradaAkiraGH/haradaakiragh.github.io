import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import * as L from 'leaflet';

const sources = {
  Huanglong: 'map-main/v13-rc1',
  Rinata: 'map-rinascita/rc1',
};

type Props = {
  region: keyof typeof sources;
  bounds: L.LatLngBoundsExpression;
  onError: (failed: boolean) => void;
};

export function TilesLayer({ region, bounds, onError }: Props) {
  const map = useMap();
  useEffect(() => {
    // CRS.Simple бесконечна, поэтому стандартный TMS не переворачивает строки.
    class GameTileLayer extends L.TileLayer {
      getTileUrl({ x, y, z }: L.Coords) {
        return `https://game-cdn.appsample.com/ww/${sources[region]}/${z}/tile-${x}_${-y - 1}.jpg`;
      }
    }
    const layer = new GameTileLayer('', {
      minZoom: 8,
      maxZoom: 16,
      minNativeZoom: 10,
      maxNativeZoom: 12,
      noWrap: true,
      bounds,
      attribution: 'AppSample',
    });
    const fail = () => onError(true);
    layer.on('tileerror', fail);
    layer.addTo(map);
    return () => {
      layer.off('tileerror', fail);
      layer.remove();
    };
  }, [map, region, bounds, onError]);
  return null;
}
