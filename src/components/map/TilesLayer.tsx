import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import * as L from 'leaflet';

const sources = {
  Huanglong: 'map-main/v13-rc1',
  Rinata: 'map-rinascita/rc1',
};

const EMPTY_TILE =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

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
    let loaded = 0;
    let errors = 0;

    const layer = new GameTileLayer('', {
      minZoom: 8,
      maxZoom: 16,
      minNativeZoom: 10,
      maxNativeZoom: 12,
      noWrap: true,
      bounds,
      errorTileUrl: EMPTY_TILE,
      attribution: 'AppSample',
    });

    const handleLoadTile = () => {
      loaded += 1;
      onError(false);
    };
    const handleTileError = () => {
      errors += 1;
      if (loaded === 0 && errors >= 4) {
        onError(true);
      }
    };
    const handleAllLoaded = () => {
      if (loaded === 0 && errors > 0) {
        onError(true);
      }
    };

    layer.on('tileload', handleLoadTile);
    layer.on('tileerror', handleTileError);
    layer.on('load', handleAllLoaded);
    layer.addTo(map);
    return () => {
      layer.off('tileload', handleLoadTile);
      layer.off('tileerror', handleTileError);
      layer.off('load', handleAllLoaded);
      layer.remove();
    };
  }, [map, region, bounds, onError]);
  return null;
}
