import React, { useEffect, useState } from 'react';
import { Activity } from 'lucide-react';
import { IndiaPortal } from './portals/india/components/IndiaPortal';
import { UsaPortal } from './portals/usa/components/UsaPortal';
import { isAnalyticsEnabled, trackEvent, trackPageView } from './core/analytics/tracker';

type CountryPortalId = 'india' | 'usa';

export default function App() {
  const [activeCountry, setActiveCountry] = useState<CountryPortalId>('india');

  useEffect(() => {
    trackPageView(
      `/portal/${activeCountry}`,
      activeCountry === 'india'
        ? 'CivicPulse — India Lok Sabha (543 Seats)'
        : 'CivicPulse — USA Congress (435 House + 100 Senate)'
    );
  }, [activeCountry]);

  const handleSwitchCountry = (nextCountry: CountryPortalId) => {
    if (nextCountry === activeCountry) return;
    trackEvent('portal_switch', {
      from_country: activeCountry,
      to_country: nextCountry
    });
    setActiveCountry(nextCountry);
  };

  return (
    <div className="min-h-screen bg-black text-neutral-100">
      {/* Global Country Portal Header */}
      <header className="sticky top-0 z-30 border-b border-neutral-800/90 bg-black/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            {/* <div className="flex h-9 w-9 items-center justify-center text-white">
              <Landmark className="h-7 w-7" />
            </div> */}
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base tracking-tight text-white" style={{ fontSize: '1.5rem', fontFamily: 'Inter' }}>Ballot.</span>
                {isAnalyticsEnabled() && (
                  <span
                    className="inline-flex items-center gap-1 rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300"
                    title="GA4 Telemetry Active"
                  >
                    <Activity className="h-2.5 w-2.5" /> GA4 Live
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Isolated Country Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-xl border border-neutral-800 bg-neutral-900 p-1">
              <button
                onClick={() => handleSwitchCountry('india')}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeCountry === 'india'
                    ? 'bg-neutral-300 text-black shadow'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <span>🇮🇳</span> India (543 Seats)
              </button>
              <button
                onClick={() => handleSwitchCountry('usa')}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeCountry === 'usa'
                    ? 'bg-neutral-300 text-black shadow'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <span>🇺🇸</span> USA (435 House + 100 Senate)
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Active Country Portal (Unmounts/mounts cleanly with isolated state) */}
      <main>
        {activeCountry === 'india' ? <IndiaPortal key="india-portal" /> : <UsaPortal key="usa-portal" />}
      </main>
    </div>
  );
}
