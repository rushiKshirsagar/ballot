import React, { useMemo } from 'react';
import { CountryPortalEngine, PortalConfig } from '../../../core/components/CountryPortalEngine';
import { buildAll543IndiaConstituencies, INDIA_STATES_UTS, projectIndiaLatLon } from '../data/indiaData';

const INDIA_COASTLINE_COORDS: [number, number][] = [
  [37.0, 74.8], [35.5, 77.5], [34.2, 79.0], [32.5, 78.8], [31.2, 78.2],
  [30.1, 80.2], [28.7, 80.1], [27.5, 83.5], [26.8, 86.8], [26.4, 88.2],
  [27.9, 88.6], [27.0, 88.9], [26.8, 91.8], [28.2, 94.8], [29.1, 96.2],
  [28.0, 97.2], [26.8, 95.4], [25.5, 94.6], [23.8, 93.3], [22.2, 92.8],
  [23.7, 91.3], [25.2, 91.8], [25.3, 89.9], [26.2, 88.6], [24.5, 88.3],
  [21.8, 88.8], [21.5, 87.0], [19.8, 85.8], [18.3, 84.0], [16.6, 82.3],
  [15.8, 80.4], [13.1, 80.3], [10.3, 79.8], [9.2, 79.3], [8.1, 77.5],
  [9.9, 76.2], [11.8, 75.4], [14.8, 74.1], [17.0, 73.3], [19.1, 72.8],
  [21.1, 72.7], [22.3, 72.2], [20.8, 70.4], [22.4, 69.0], [23.6, 68.5],
  [24.5, 71.1], [26.5, 70.1], [28.1, 71.8], [30.1, 73.9], [31.6, 74.6],
  [32.7, 74.6], [34.4, 73.8], [35.8, 74.4]
];

export const IndiaPortal: React.FC = () => {
  const units = useMemo(() => buildAll543IndiaConstituencies(), []);

  const mapSilhouettePaths = useMemo(() => {
    const mainland =
      INDIA_COASTLINE_COORDS.map(([lat, lon], idx) => {
        const [x, y] = projectIndiaLatLon(lat, lon);
        return `${idx === 0 ? 'M' : 'L'} ${x},${y}`;
      }).join(' ') + ' Z';

    const [ax, ay] = projectIndiaLatLon(11.62, 92.72);
    const andaman = `M ${ax - 0.8},${ay - 3.5} L ${ax + 0.9},${ay - 3.5} L ${ax + 0.9},${ay + 3.5} L ${ax - 0.8},${ay + 3.5} Z`;

    const [lx, ly] = projectIndiaLatLon(10.56, 72.64);
    const lakshadweep = `M ${lx - 0.9},${ly - 1.5} L ${lx + 0.9},${ly - 1.5} L ${lx + 0.9},${ly + 1.5} L ${lx - 0.9},${ly + 1.5} Z`;

    return [mainland, andaman, lakshadweep];
  }, []);

  const config: PortalConfig = useMemo(
    () => ({
      countryCode: 'IN',
      countryName: 'India',
      flag: '🇮🇳',
      chamberTitle: 'India — Lok Sabha Parliamentary Constituencies',
      totalSeatsLabel: '543 Seats (28 States + 8 UTs)',
      subUnitLabel: 'Vidhan Sabha',
      regions: INDIA_STATES_UTS,
      units,
      defaultSelectedId: 'UP-77',
      mapSilhouettePaths,
      accentGradient: 'from-neutral-800 to-black',
      categoryOptions: ['GEN', 'SC', 'ST']
    }),
    [units, mapSilhouettePaths]
  );

  return <CountryPortalEngine config={config} />;
};