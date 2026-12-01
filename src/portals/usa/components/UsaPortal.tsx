import React, { useMemo } from 'react';
import { CountryPortalEngine, PortalConfig } from '../../../core/components/CountryPortalEngine';
import { buildAll435USADistricts, projectUSALatLon, USA_STATES } from '../data/usaData';

const USA_COASTLINE_COORDS: [number, number][] = [
  [48.4, -124.7], [49.0, -122.8], [49.0, -116.0], [49.0, -104.0], [49.0, -95.2],
  [48.0, -89.6], [46.5, -84.4], [45.8, -84.7], [43.0, -82.4], [42.3, -83.0],
  [41.7, -83.5], [42.2, -80.1], [43.3, -79.0], [44.2, -76.5], [45.0, -74.7],
  [45.0, -71.5], [47.4, -69.2], [44.8, -67.0], [43.6, -70.2], [42.3, -71.0],
  [41.7, -70.0], [41.3, -72.0], [40.6, -74.0], [39.3, -74.4], [38.9, -75.1],
  [37.0, -76.0], [35.2, -75.5], [33.9, -78.0], [32.0, -80.9], [30.7, -81.5],
  [28.5, -80.6], [25.2, -80.3], [26.0, -81.8], [27.9, -82.8], [29.9, -84.4],
  [30.3, -87.5], [29.3, -89.4], [29.7, -93.8], [27.8, -97.1], [25.9, -97.2],
  [29.3, -101.0], [29.6, -104.4], [31.8, -106.5], [31.3, -111.1], [32.7, -114.7],
  [32.6, -117.1], [34.0, -118.5], [34.5, -120.6], [37.8, -122.5], [40.4, -124.4],
  [43.4, -124.3], [46.2, -124.0]
];

export const UsaPortal: React.FC = () => {
  const units = useMemo(() => buildAll435USADistricts(), []);

  const mapSilhouettePaths = useMemo(() => {
    const lower48 =
      USA_COASTLINE_COORDS.map(([lat, lon], idx) => {
        const [x, y] = projectUSALatLon(lat, lon);
        return `${idx === 0 ? 'M' : 'L'} ${x},${y}`;
      }).join(' ') + ' Z';

    const alaska = 'M 9,77 L 17,77 L 19,82 L 16,88 L 10,87 L 8,82 Z';
    const hawaii = 'M 25,84 L 31,84 L 31,89 L 25,89 Z';

    return [lower48, alaska, hawaii];
  }, []);

  const config: PortalConfig = useMemo(
    () => ({
      countryCode: 'US',
      countryName: 'United States',
      flag: '🇺🇸',
      chamberTitle: 'United States — House Districts & Senate Portal',
      totalSeatsLabel: '435 House + 100 Senate',
      subUnitLabel: 'Counties / Sub-Districts',
      regions: USA_STATES,
      units,
      defaultSelectedId: 'NJ-08',
      mapSilhouettePaths,
      accentGradient: 'from-neutral-800 to-black',
      categoryOptions: ['HOUSE', 'AT-LARGE']
    }),
    [units, mapSilhouettePaths]
  );

  return <CountryPortalEngine config={config} />;
};