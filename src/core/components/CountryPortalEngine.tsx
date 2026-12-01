import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Award,
  Building2,
  CheckCircle2,
  ChevronRight,
  Compass,
  Filter,
  GraduationCap,
  Grid,
  History,
  Hospital,
  Landmark,
  Layers,
  Map as MapIcon,
  RotateCcw,
  Search,
  ShieldAlert,
  TrendingUp,
  UserCheck,
  Users,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { ConstituencyUnit, RegionGroup } from '../types/portal';
import { getScoreBadgeClasses, getScoreColor } from './CoreUI';
import { trackEvent } from '../analytics/tracker';

export interface PortalConfig {
  countryCode: 'IN' | 'US';
  countryName: string;
  flag: string;
  chamberTitle: string;
  totalSeatsLabel: string;
  subUnitLabel: string;
  regions: RegionGroup[];
  units: ConstituencyUnit[];
  defaultSelectedId: string;
  mapSilhouettePaths: string[];
  accentGradient: string;
  categoryOptions: string[];
}

type LayerMode = 'overall' | 'healthcare' | 'education' | 'party' | 'category';
type ViewMode = 'geo' | 'matrix';
type DetailTab = 'overview' | 'representative' | 'history' | 'subunits' | 'hospitals' | 'schools';

export const CountryPortalEngine: React.FC<{ config: PortalConfig }> = ({ config }) => {
  const [selectedId, setSelectedId] = useState<string>(config.defaultSelectedId);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRegion, setSelectedRegion] = useState<string>('ALL');
  const [selectedMacro, setSelectedMacro] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [minScore, setMinScore] = useState<number>(0);
  const [layerMode, setLayerMode] = useState<LayerMode>('overall');
  const [viewMode, setViewMode] = useState<ViewMode>('geo');
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const macroRegions = useMemo(
    () => ['ALL', ...Array.from(new Set(config.regions.map((r) => r.macroRegion)))],
    [config.regions]
  );

  const filteredUnits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return config.units.filter((u) => {
      if (selectedRegion !== 'ALL' && u.regionCode !== selectedRegion) return false;
      if (selectedMacro !== 'ALL' && u.macroRegion !== selectedMacro) return false;
      if (selectedCategory !== 'ALL' && u.category !== selectedCategory) return false;
      if (u.scores.overall < minScore) return false;
      if (q) {
        const match =
          u.name.toLowerCase().includes(q) ||
          u.code.toLowerCase().includes(q) ||
          u.regionName.toLowerCase().includes(q) ||
          u.currentRep.name.toLowerCase().includes(q) ||
          u.currentRep.party.toLowerCase().includes(q) ||
          u.subSegments.some((s) => s.name.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [config.units, searchQuery, selectedRegion, selectedMacro, selectedCategory, minScore]);

  const selectedUnit = useMemo(
    () => config.units.find((u) => u.id === selectedId) || filteredUnits[0] || config.units[0],
    [config.units, selectedId, filteredUnits]
  );

  const groupedByRegion = useMemo(() => {
    const map = new Map<string, ConstituencyUnit[]>();
    for (const u of filteredUnits) {
      const list = map.get(u.regionCode) || [];
      list.push(u);
      map.set(u.regionCode, list);
    }
    return config.regions
      .filter((r) => map.has(r.code))
      .map((r) => ({ region: r, items: map.get(r.code)! }));
  }, [config.regions, filteredUnits]);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    const timer = window.setTimeout(() => {
      trackEvent('civic_search', {
        country: config.countryCode,
        search_term: trimmed.slice(0, 80),
        results_count: filteredUnits.length
      });
    }, 900);
    return () => window.clearTimeout(timer);
  }, [searchQuery, filteredUnits.length, config.countryCode]);

  const handleSelectConstituency = (u: ConstituencyUnit, source: 'map' | 'cartogram' | 'directory' | 'region_drill') => {
    setSelectedId(u.id);
    trackEvent('constituency_select', {
      country: config.countryCode,
      seat_code: u.code,
      seat_name: u.name,
      region_name: u.regionName,
      party: u.currentRep.party,
      overall_score: u.scores.overall,
      selection_source: source
    });
  };

  const getNodeFill = (u: ConstituencyUnit): string => {
    if (layerMode === 'party') return u.currentRep.partyColor;
    if (layerMode === 'category') {
      if (u.category === 'SC') return '#a855f7';
      if (u.category === 'ST') return '#ec4899';
      if (u.category === 'AT-LARGE') return '#06b6d4';
      return '#38bdf8';
    }
    const val =
      layerMode === 'healthcare'
        ? u.scores.healthcare
        : layerMode === 'education'
        ? u.scores.education
        : u.scores.overall;
    return getScoreColor(val);
  };

  const handleSelectRegionDrill = (regionCode: string) => {
    setSelectedRegion(regionCode);
    trackEvent('filter_applied', { country: config.countryCode, filter_type: 'state_or_ut', filter_value: regionCode });
    if (regionCode === 'ALL') {
      setZoom(1);
      setPan({ x: 0, y: 0 });
      return;
    }
    const reg = config.regions.find((r) => r.code === regionCode);
    if (reg) {
      const z = 2.6;
      setZoom(z);
      setPan({
        x: (50 - reg.center[0]) * z * 4.2,
        y: (50 - reg.center[1]) * z * 4.2
      });
      const firstInState = config.units.find((u) => u.regionCode === regionCode);
      if (firstInState) handleSelectConstituency(firstInState, 'region_drill');
    }
  };

  const avgScore = useMemo(() => {
    if (!filteredUnits.length) return 0;
    return Math.round(filteredUnits.reduce((acc, u) => acc + u.scores.overall, 0) / filteredUnits.length);
  }, [filteredUnits]);

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-5 sm:px-6">
      {/* Top KPI & Filter Bar */}
      <div className="mb-5 grid gap-3 rounded-2xl border border-neutral-800 bg-neutral-900/80 p-4 lg:grid-cols-12">
        <div className="flex flex-wrap items-center gap-3 lg:col-span-5">
          {/* <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${config.accentGradient} text-xl shadow-lg`}>
            {config.flag}
          </div> */}
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white">{config.chamberTitle}</h2>
              <span className="rounded-full border border-neutral-400 bg-neutral-300 px-2.5 py-0.5 text-xs font-semibold text-black">
                {config.totalSeatsLabel}
              </span>
            </div>
            <p className="text-xs text-neutral-400">
              Showing <strong className="text-neutral-200">{filteredUnits.length}</strong> of {config.units.length} seats • Avg Public Affairs Score:{' '}
              <strong className="text-emerald-400">{avgScore}/100</strong>
            </p>
          </div>
        </div>

        {/* Search + State + Category Filters */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4 lg:col-span-7">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search seat, code, representative, ${config.subUnitLabel}...`}
              className="w-full rounded-xl border border-neutral-700 bg-black py-2 pl-9 pr-3 text-xs text-white placeholder-neutral-500 focus:border-neutral-300 focus:outline-none"
            />
          </div>

          <select
            value={selectedRegion}
            onChange={(e) => handleSelectRegionDrill(e.target.value)}
            className="rounded-xl border border-neutral-700 bg-black px-3 py-2 text-xs text-neutral-200 focus:border-neutral-300 focus:outline-none"
            
          >
            <option value="ALL">All States / Territories ({config.regions.length})</option>
            {config.regions.map((r) => (
              <option key={r.code} value={r.code}>
                {r.name} ({r.seats})
              </option>
            ))}
          </select>

          <select
            value={selectedCategory}
            onChange={(e) => { setSelectedCategory(e.target.value); trackEvent('filter_applied', { country: config.countryCode, filter_type: 'seat_category', filter_value: e.target.value }); }}
            className="rounded-xl border border-neutral-700 bg-black px-3 py-2 text-xs text-neutral-200 focus:border-neutral-300 focus:outline-none"
          >
            <option value="ALL">All Seat Types</option>
            {config.categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                Type: {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Macro-region pills + Min Score Slider */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-800/80 pt-3 lg:col-span-12">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 flex items-center gap-1 text-[11px] font-medium text-neutral-400">
              <Filter className="h-3.5 w-3.5" /> Region:
            </span>
            {macroRegions.map((m) => (
              <button
                key={m}
                onClick={() => {
                  setSelectedMacro(m);
                  trackEvent('filter_applied', { country: config.countryCode, filter_type: 'macro_region', filter_value: m });
                  setSelectedRegion('ALL');
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  selectedMacro === m
                    ? 'bg-neutral-300 text-black'
                    : 'bg-neutral-800/80 text-neutral-300 hover:bg-neutral-800'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-neutral-300">
              <span>Min Score:</span>
              <input
                type="range"
                min={0}
                max={90}
                step={5}
                value={minScore}
                onChange={(e) => setMinScore(Number(e.target.value))}
                className="h-1.5 w-24 accent-neutral-300"
              />
              <span className="w-7 font-mono text-xs font-semibold text-white">{minScore}+</span>
            </label>
            {(selectedRegion !== 'ALL' || selectedMacro !== 'ALL' || selectedCategory !== 'ALL' || minScore > 0 || searchQuery) && (
              <button
                onClick={() => {
                  setSelectedRegion('ALL');
                  setSelectedMacro('ALL');
                  setSelectedCategory('ALL');
                  setMinScore(0);
                  setSearchQuery('');
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-neutral-700 bg-neutral-800 px-2.5 py-1 text-xs text-neutral-300 hover:text-white"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main 3-Column Workspace: Map/Matrix + Directory + Constituency Deep-Dive */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* LEFT (5 cols): Interactive Geo Map & Zero-Overlap Seat Matrix */}
        <div className="flex flex-col rounded-2xl border border-neutral-800 bg-neutral-900/80 p-4 xl:col-span-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-xl border border-neutral-800 bg-black p-1">
              <button
                onClick={() => { setViewMode('geo'); trackEvent('map_view_toggle', { country: config.countryCode, view_mode: 'geo' }); }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === 'geo' ? 'bg-neutral-300 text-black' : 'text-neutral-400 hover:text-white'
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" /> Geo Map ({filteredUnits.length})
              </button>
              <button
                onClick={() => { setViewMode('matrix'); trackEvent('map_view_toggle', { country: config.countryCode, view_mode: 'matrix' }); }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  viewMode === 'matrix' ? 'bg-neutral-300 text-black' : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Grid className="h-3.5 w-3.5" /> Seat Cartogram
              </button>
            </div>

            {/* Color Layer Switcher */}
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  { id: 'overall', label: 'Score' },
                  { id: 'healthcare', label: 'Health' },
                  { id: 'education', label: 'Edu' },
                  { id: 'party', label: 'Party' },
                  { id: 'category', label: 'Type' }
                ] as { id: LayerMode; label: string }[]
              ).map((l) => (
                <button
                  key={l.id}
                  onClick={() => { setLayerMode(l.id); trackEvent('map_layer_change', { country: config.countryCode, layer: l.id }); }}
                  className={`rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                    layerMode === l.id
                      ? 'bg-neutral-300 text-black'
                      : 'bg-black text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {viewMode === 'geo' ? (
            <div
              className="relative h-[470px] w-full cursor-grab overflow-hidden rounded-xl border border-neutral-800 bg-black active:cursor-grabbing"
              onWheel={(e) => {
                e.preventDefault();
                setZoom((z) => Math.min(5, Math.max(1, Number((z + (e.deltaY < 0 ? 0.35 : -0.35)).toFixed(2)))));
              }}
              onMouseDown={(e) => {
                setIsDragging(true);
                setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
              }}
              onMouseMove={(e) => {
                if (!isDragging) return;
                setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
              }}
              onMouseUp={() => setIsDragging(false)}
              onMouseLeave={() => setIsDragging(false)}
            >
              {/* Zoom controls */}
              <div className="absolute right-3 top-3 z-10 flex flex-col gap-1.5">
                <button
                  onClick={() => setZoom((z) => Math.min(5, z + 0.5))}
                  className="rounded-lg border border-neutral-700 bg-neutral-900/90 p-1.5 text-neutral-300 hover:text-white"
                  title="Zoom In"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setZoom((z) => Math.max(1, z - 0.5))}
                  className="rounded-lg border border-neutral-700 bg-neutral-900/90 p-1.5 text-neutral-300 hover:text-white"
                  title="Zoom Out"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  onClick={() => {
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                    setSelectedRegion('ALL');
                  }}
                  className="rounded-lg border border-neutral-700 bg-neutral-900/90 p-1.5 text-neutral-300 hover:text-white"
                  title="Reset View"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>

              <svg
                viewBox="0 0 100 100"
                className="h-full w-full select-none"
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: 'center center',
                  transition: isDragging ? 'none' : 'transform 0.2s ease-out'
                }}
              >
                <defs>
                  <pattern id="civicGrid" width="10" height="10" patternUnits="userSpaceOnUse">
                    <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#262626" strokeWidth="0.25" />
                  </pattern>
                </defs>
                <rect width="100" height="100" fill="url(#civicGrid)" />

                {/* Country Silhouette Polygon */}
                {config.mapSilhouettePaths.map((d, i) => (
                  <path
                    key={i}
                    d={d}
                    fill="#171717"
                    stroke="#404040"
                    strokeWidth="0.45"
                  />
                ))}

                {/* State Labels */}
                {config.regions.map((r) => (
                  <text
                    key={r.code}
                    x={r.center[0]}
                    y={r.center[1]}
                    textAnchor="middle"
                    fontSize={zoom > 2 ? '1.7' : '1.45'}
                    fill="#737373"
                    fontWeight="600"
                    className="pointer-events-none"
                  >
                    {r.code}
                  </text>
                ))}

                {/* All Constituency Nodes */}
                {filteredUnits.map((u) => {
                  const isSelected = selectedUnit?.id === u.id;
                  const radius = isSelected ? 1.55 / Math.sqrt(zoom) : 0.88 / Math.sqrt(zoom);
                  return (
                    <g
                      key={u.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectConstituency(u, 'map');
                      }}
                      className="cursor-pointer"
                    >
                      {isSelected && (
                        <circle
                          cx={u.coordinates[0]}
                          cy={u.coordinates[1]}
                          r={radius * 1.9}
                          fill="none"
                          stroke="#ffffff"
                          strokeWidth={0.35 / Math.sqrt(zoom)}
                        />
                      )}
                      <circle
                        cx={u.coordinates[0]}
                        cy={u.coordinates[1]}
                        r={radius}
                        fill={getNodeFill(u)}
                        fillOpacity={isSelected ? 1 : 0.88}
                        stroke={isSelected ? '#ffffff' : '#000000'}
                        strokeWidth={0.22 / Math.sqrt(zoom)}
                      >
                        <title>{`${u.code} • ${u.name} (${u.currentRep.name} - ${u.currentRep.party}) • Score: ${u.scores.overall}`}</title>
                      </circle>
                    </g>
                  );
                })}
              </svg>

              <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between rounded-lg border border-neutral-800 bg-neutral-900/90 px-3 py-1.5 text-[11px] text-neutral-400">
                <span>Scroll to zoom • Drag to pan • Click any seat node</span>
                <span className="font-mono text-neutral-300">{zoom.toFixed(1)}x</span>
              </div>
            </div>
          ) : (
            /* Equal-Area Zero-Overlap Electoral Cartogram */
            <div className="h-[470px] overflow-y-auto rounded-xl border border-neutral-800 bg-black p-3">
              <div className="space-y-3">
                {groupedByRegion.map(({ region, items }) => (
                  <div key={region.code} className="rounded-xl border border-neutral-800/80 bg-neutral-900/60 p-2.5">
                    <div className="mb-1.5 flex items-center justify-between">
                      <button
                        onClick={() => handleSelectRegionDrill(region.code)}
                        className="text-xs font-semibold text-neutral-200 hover:text-white"
                      >
                        {region.name} ({region.code})
                      </button>
                      <span className="text-[10px] text-neutral-400">{items.length} seats</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {items.map((u) => {
                        const active = selectedUnit?.id === u.id;
                        return (
                          <button
                            key={u.id}
                            onClick={() => handleSelectConstituency(u, 'cartogram')}
                            title={`${u.code}: ${u.name} (${u.currentRep.party}) — Score ${u.scores.overall}`}
                            style={{ backgroundColor: getNodeFill(u) }}
                            className={`h-4 w-4 rounded-sm transition-transform hover:scale-125 ${
                              active ? 'ring-2 ring-white scale-125' : 'opacity-85 hover:opacity-100'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Legend */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-400">
            {layerMode === 'party' ? (
              <span>Colored by Sitting Representative Party</span>
            ) : layerMode === 'category' ? (
              <span>Colored by Seat Classification ({config.categoryOptions.join(' / ')})</span>
            ) : (
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> 82+ Strong</span>
                <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-blue-500" /> 70–81 Good</span>
                <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> 58–69 Fair</span>
                <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> &lt;58 Needs Focus</span>
              </div>
            )}
          </div>
        </div>

        {/* MIDDLE (2 cols): Scrollable Constituency Directory */}
        <div className="flex h-[565px] flex-col rounded-2xl border border-neutral-800 bg-neutral-900/80 p-3 xl:col-span-2">
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Directory ({filteredUnits.length})
            </span>
          </div>
          <div className="flex-1 space-y-1.5 overflow-y-auto pr-1">
            {filteredUnits.slice(0, 180).map((u) => {
              const isSelected = selectedUnit?.id === u.id;
              return (
                <button
                  key={u.id}
                  onClick={() => handleSelectConstituency(u, 'directory')}
                  className={`w-full rounded-xl border p-2.5 text-left transition ${
                    isSelected
                      ? 'border-neutral-300 bg-neutral-300 text-black shadow-sm'
                      : 'border-neutral-800/80 bg-black/60 text-white hover:border-neutral-700 hover:bg-neutral-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className={`font-mono text-[10px] font-bold ${isSelected ? 'text-black' : 'text-white'}`}>{u.code}</span>
                    <span className={`rounded border px-1.5 py-0.2 text-[10px] font-bold ${getScoreBadgeClasses(u.scores.overall)}`}>
                      {u.scores.overall}
                    </span>
                  </div>
                  <div className={`mt-0.5 truncate text-xs font-semibold ${isSelected ? 'text-black' : 'text-white'}`}>{u.name}</div>
                  <div className={`mt-1 flex items-center justify-between text-[10px] ${isSelected ? 'text-neutral-700' : 'text-neutral-400'}`}>
                    <span className="truncate">{u.currentRep.name}</span>
                    <span
                      className="ml-1 shrink-0 rounded px-1.5 py-0.5 font-bold text-white"
                      style={{ backgroundColor: u.currentRep.partyColor }}
                    >
                      {u.currentRep.party}
                    </span>
                  </div>
                </button>
              );
            })}
            {filteredUnits.length > 180 && (
              <div className="rounded-lg bg-black p-2 text-center text-[11px] text-neutral-400">
                Showing top 180 of {filteredUnits.length} matches. Filter by state or search to narrow.
              </div>
            )}
          </div>
        </div>

        {/* RIGHT (5 cols): Deep-Dive Constituency & Public Affairs Inspector */}
        {selectedUnit && (
          <div className="flex flex-col rounded-2xl border border-neutral-800 bg-neutral-900/80 p-5 xl:col-span-5">
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-800 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-neutral-300 px-2.5 py-1 font-mono text-xs font-bold text-black">
                    {selectedUnit.code}
                  </span>
                  <span className="rounded-lg border border-neutral-700 bg-neutral-800 px-2 py-0.5 text-[11px] font-medium text-neutral-300">
                    {selectedUnit.regionName} • {selectedUnit.category}
                  </span>
                </div>
                <h3 className="mt-1.5 text-xl font-bold text-white">{selectedUnit.name}</h3>
                <p className="mt-0.5 text-xs text-neutral-400">
                  Pop: {selectedUnit.population} • Electors: {selectedUnit.electors} • Area: {selectedUnit.areaSqKm}
                </p>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-neutral-800 bg-black px-4 py-2.5">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                    Public Affairs
                  </div>
                  <div className="text-2xl font-extrabold text-white">
                    {selectedUnit.scores.overall}
                    <span className="text-xs font-normal text-neutral-500">/100</span>
                  </div>
                </div>
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: getScoreColor(selectedUnit.scores.overall) }}
                >
                  <Award className="h-5 w-5" />
                </div>
              </div>
            </div>

            {/* Sub-Navigation Tabs */}
            <div className="mt-3 flex flex-wrap gap-1.5 border-b border-neutral-800 pb-3">
              {(
                [
                  { id: 'overview', label: 'Scorecard', icon: Activity },
                  { id: 'representative', label: 'Current Rep', icon: UserCheck },
                  { id: 'history', label: 'History', icon: History },
                  { id: 'subunits', label: config.subUnitLabel, icon: Layers },
                  { id: 'hospitals', label: `Hospitals (${selectedUnit.hospitals.length})`, icon: Hospital },
                  { id: 'schools', label: `Schools (${selectedUnit.schools.length})`, icon: GraduationCap }
                ] as { id: DetailTab; label: string; icon: React.ElementType }[]
              ).map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => { setActiveTab(t.id); trackEvent('detail_tab_view', { country: config.countryCode, seat_code: selectedUnit.code, tab: t.id }); }}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                      activeTab === t.id
                        ? 'bg-neutral-300 text-black'
                        : 'bg-black text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Tab Content */}
            <div className="mt-4 flex-1 overflow-y-auto">
              {activeTab === 'overview' && (
                <div className="space-y-4">
                  {/* 4 Pillar Bars */}
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'Healthcare Infrastructure', score: selectedUnit.scores.healthcare },
                      { label: 'Education & Literacy', score: selectedUnit.scores.education },
                      { label: 'Civic & Transit Infra', score: selectedUnit.scores.infrastructure },
                      { label: 'Rep Governance & Funds', score: selectedUnit.scores.governance }
                    ].map((pillar) => (
                      <div key={pillar.label} className="rounded-xl border border-neutral-800 bg-black/70 p-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-neutral-400">{pillar.label}</span>
                          <span className="font-bold text-white">{pillar.score}%</span>
                        </div>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-neutral-800">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${pillar.score}%`,
                              backgroundColor: getScoreColor(pillar.score)
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Sitting Rep Quick Card */}
                  <div className="rounded-xl border border-neutral-800 bg-black/70 p-3.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[11px] uppercase tracking-wider text-neutral-400">Incumbent Representative</div>
                        <div className="mt-0.5 text-base font-bold text-white">{selectedUnit.currentRep.name}</div>
                        <div className="text-xs text-neutral-400">
                          {selectedUnit.currentRep.partyFull} • {selectedUnit.currentRep.termStart}
                        </div>
                      </div>
                      <span
                        className="rounded-xl px-3 py-1.5 text-xs font-bold text-white"
                        style={{ backgroundColor: selectedUnit.currentRep.partyColor }}
                      >
                        {selectedUnit.currentRep.party}
                      </span>
                    </div>
                  </div>

                  {/* USA U.S. Senators Card if present */}
                  {selectedUnit.upperHouseOrSecondary && (
                    <div className="rounded-xl border border-white/20 bg-white/5 p-3.5">
                      <div className="text-xs font-semibold text-white">
                        {selectedUnit.upperHouseOrSecondary.title}
                      </div>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        {selectedUnit.upperHouseOrSecondary.members.map((sen) => (
                          <div key={sen.name} className="rounded-lg border border-neutral-800 bg-black/80 p-2.5">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-white">{sen.name}</span>
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-bold text-white ${
                                  sen.party === 'D' ? 'bg-blue-600' : sen.party === 'R' ? 'bg-red-600' : 'bg-purple-600'
                                }`}
                              >
                                {sen.party}
                              </span>
                            </div>
                            <div className="mt-1 text-[10px] text-neutral-400">{sen.classOrTerm}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Civic Highlights */}
                  <div className="rounded-xl border border-neutral-800 bg-black/70 p-3.5">
                    <div className="mb-2 text-xs font-semibold text-neutral-300">Constituency Intelligence Notes</div>
                    <ul className="space-y-1.5 text-xs text-neutral-400">
                      {selectedUnit.civicHighlights.map((h, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {activeTab === 'representative' && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-neutral-800 bg-black p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-base font-bold text-white">{selectedUnit.currentRep.name}</h4>
                        <p className="text-xs text-neutral-400">{selectedUnit.currentRep.partyFull}</p>
                      </div>
                      <span className="rounded-lg border border-neutral-700 bg-neutral-900 px-2.5 py-1 text-xs text-neutral-300">
                        Term #{selectedUnit.currentRep.termsServed}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                      <div className="rounded-lg bg-neutral-900 p-2.5">
                        <div className="text-[10px] text-neutral-400">Session Attendance</div>
                        <div className="mt-0.5 text-sm font-bold text-emerald-400">{selectedUnit.currentRep.attendance}</div>
                      </div>
                      <div className="rounded-lg bg-neutral-900 p-2.5">
                        <div className="text-[10px] text-neutral-400">Questions / Bills</div>
                        <div className="mt-0.5 text-sm font-bold text-white">{selectedUnit.currentRep.questionsOrBills}</div>
                      </div>
                      <div className="rounded-lg bg-neutral-900 p-2.5">
                        <div className="text-[10px] text-neutral-400">Debates / Roll-Call Votes</div>
                        <div className="mt-0.5 text-sm font-bold text-white">{selectedUnit.currentRep.debatesOrVotes}</div>
                      </div>
                      <div className="rounded-lg bg-neutral-900 p-2.5">
                        <div className="text-[10px] text-neutral-400">{selectedUnit.currentRep.fundLabel}</div>
                        <div className="mt-0.5 text-sm font-bold text-sky-400">{selectedUnit.currentRep.fundUtilization}</div>
                      </div>
                      <div className="rounded-lg bg-neutral-900 p-2.5">
                        <div className="text-[10px] text-neutral-400">Declared Assets / Worth</div>
                        <div className="mt-0.5 text-sm font-bold text-white">{selectedUnit.currentRep.declaredAssets}</div>
                      </div>
                      <div className="rounded-lg bg-neutral-900 p-2.5">
                        <div className="text-[10px] text-neutral-400">Disclosed Cases</div>
                        <div className="mt-0.5 text-sm font-bold text-amber-400">{selectedUnit.currentRep.criminalOrEthicsCases}</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'history' && (
                <div className="overflow-hidden rounded-xl border border-neutral-800 bg-black">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-neutral-800 bg-neutral-900 text-[11px] uppercase text-neutral-400">
                      <tr>
                        <th className="px-3 py-2.5">Cycle</th>
                        <th className="px-3 py-2.5">Elected Representative</th>
                        <th className="px-3 py-2.5">Party</th>
                        <th className="px-3 py-2.5">Margin</th>
                        <th className="px-3 py-2.5">Turnout</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-800/80">
                      {selectedUnit.history.map((h) => (
                        <tr key={h.cycle} className="hover:bg-neutral-900/60">
                          <td className="px-3 py-2.5 font-mono font-bold text-white">{h.cycle}</td>
                          <td className="px-3 py-2.5 font-medium text-white">{h.winner}</td>
                          <td className="px-3 py-2.5 text-neutral-300">{h.party}</td>
                          <td className="px-3 py-2.5 text-emerald-400">{h.margin}</td>
                          <td className="px-3 py-2.5 text-neutral-400">{h.turnout}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === 'subunits' && (
                <div className="space-y-2">
                  <div className="text-xs text-neutral-400">
                    Nested {config.subUnitLabel} segments inside <strong className="text-white">{selectedUnit.name}</strong>:
                  </div>
                  {selectedUnit.subSegments.map((seg) => (
                    <div
                      key={seg.code}
                      className="flex items-center justify-between rounded-xl border border-neutral-800 bg-black p-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] text-white">{seg.code}</span>
                          <span className="text-xs font-bold text-white">{seg.name}</span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-neutral-400">
                          Rep: {seg.representative} ({seg.party}) • {seg.category}
                        </div>
                      </div>
                      <span className={`rounded border px-2 py-0.5 text-xs font-bold ${getScoreBadgeClasses(seg.civicScore)}`}>
                        {seg.civicScore}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'hospitals' && (
                <div className="space-y-2.5">
                  {selectedUnit.hospitals.map((hosp, idx) => (
                    <div key={idx} className="rounded-xl border border-neutral-800 bg-black p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-bold text-white">{hosp.name}</div>
                          <div className="text-xs text-neutral-400">{hosp.type} • {hosp.specialty}</div>
                        </div>
                        <span className="rounded-lg bg-emerald-500/15 px-2 py-0.5 text-xs font-bold text-emerald-300">
                          ★ {hosp.rating}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center gap-4 text-[11px] text-neutral-300">
                        <span>Capacity: <strong>{hosp.beds} beds</strong></span>
                        <span className="text-emerald-400">● {hosp.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'schools' && (
                <div className="space-y-2.5">
                  {selectedUnit.schools.map((sch, idx) => (
                    <div key={idx} className="rounded-xl border border-neutral-800 bg-black p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-bold text-white">{sch.name}</div>
                          <div className="text-xs text-neutral-400">{sch.type} • {sch.boardOrSystem}</div>
                        </div>
                        <span className="rounded-lg bg-blue-500/15 px-2 py-0.5 text-xs font-bold text-blue-300">
                          ★ {sch.rating}
                        </span>
                      </div>
                      <div className="mt-2 text-[11px] text-neutral-300">
                        Enrollment: <strong>{sch.enrollment.toLocaleString()} students</strong>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
