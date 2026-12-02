import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { LocateFixed, MapPin, Search, SlidersHorizontal } from 'lucide-react';
import { api } from '../../lib/api';
import type { ActivityCardDto, CategoryDto } from '../../lib/types';
import { AREA_PRESETS } from '../../lib/presets';
import { ActivityCard } from '../../components/ui/ActivityCard';
import { Modal } from '../../components/ui/Modal';

export function DiscoverPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [q, setQ] = useState(searchParams.get('q') ?? '');
  const [category, setCategory] = useState(searchParams.get('category') ?? '');
  const [datePreset, setDatePreset] = useState(searchParams.get('datePreset') ?? 'any');
  const [timeOfDay, setTimeOfDay] = useState('');
  const [sort, setSort] = useState<'soonest' | 'nearest' | 'newest'>('soonest');
  const [radiusKm, setRadiusKm] = useState(25);
  const [limit, setLimit] = useState(24);
  const [coords, setCoords] = useState<{ lat: number; lng: number; label: string } | null>(() => {
    const lat = searchParams.get('lat');
    const lng = searchParams.get('lng');
    const area = searchParams.get('area');
    if (lat && lng) {
      return { lat: Number(lat), lng: Number(lng), label: area ?? 'Selected area' };
    }
    return null;
  });

  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [filtersModalOpen, setFiltersModalOpen] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const queryString = new URLSearchParams();
  if (q.trim()) queryString.set('q', q.trim());
  if (category) queryString.set('category', category);
  if (datePreset !== 'any') queryString.set('datePreset', datePreset);
  if (timeOfDay) queryString.set('timeOfDay', timeOfDay);
  queryString.set('sort', sort);
  queryString.set('limit', String(limit));
  if (coords) {
    queryString.set('lat', String(coords.lat));
    queryString.set('lng', String(coords.lng));
    queryString.set('radiusKm', String(radiusKm));
  }

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['activities', 'discover', queryString.toString()],
    queryFn: () =>
      api.get<{ items: ActivityCardDto[]; total: number }>(`/activities?${queryString.toString()}`),
  });

  const { data: spontaneousData } = useQuery({
    queryKey: ['activities', 'spontaneous'],
    queryFn: () =>
      api.get<{ items: ActivityCardDto[] }>('/activities?datePreset=spontaneous&limit=2'),
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get<{ items: CategoryDto[] }>('/categories'),
  });

  const handleUseDeviceLocation = () => {
    setGeoError(null);
    if (!navigator.geolocation) {
      setGeoError('Browser geolocation is not supported on this device.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: 'Near you',
        });
        setSort('nearest');
        setLocationModalOpen(false);
      },
      () => {
        setGeoError('Location permission was denied. Choose a neighbourhood below instead.');
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const items = data?.items ?? [];
  const spontaneous = spontaneousData?.items ?? [];
  const categories = categoriesData?.items ?? [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 pb-24 md:pb-16">
      {/* Header */}
      <p className="mv-eyebrow mb-2">
        {coords ? coords.label.toUpperCase() : 'ALL NEIGHBOURHOODS'} ·{' '}
        {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase()}
      </p>
      <h1 className="font-serif-display text-4xl sm:text-6xl font-medium leading-[0.95] mb-8">
        Go where the day{' '}
        <em className="italic font-medium" style={{ color: 'var(--mv-terra)' }}>
          takes you.
        </em>
      </h1>

      {/* Search & Location Bar */}
      <div
        className="flex flex-col sm:flex-row items-stretch sm:items-center border rounded-xl overflow-hidden mb-5"
        style={{
          backgroundColor: 'var(--mv-card)',
          borderColor: 'var(--mv-border)',
          boxShadow: 'var(--mv-shadow-card)',
        }}
      >
        <div className="flex-1 flex items-center gap-3 px-4 py-3 border-b sm:border-b-0 sm:border-r" style={{ borderColor: 'var(--mv-border)' }}>
          <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--mv-body)' }} />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search coffee, pottery, football, cinema..."
            className="w-full bg-transparent text-sm focus:outline-none"
            style={{ color: 'var(--mv-ink)' }}
          />
        </div>
        <button
          type="button"
          onClick={() => setLocationModalOpen(true)}
          className="px-5 py-3.5 text-sm font-medium inline-flex items-center gap-2 hover:opacity-80 cursor-pointer shrink-0"
          style={{ color: 'var(--mv-ink)' }}
        >
          <MapPin className="w-4 h-4" style={{ color: 'var(--mv-terra)' }} />
          <span>{coords ? `${coords.label} (${radiusKm} km)` : 'Choose location'}</span>
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2.5 mb-8">
        {[
          { id: 'any', label: 'For you' },
          { id: 'today', label: 'Today' },
          { id: 'tomorrow', label: 'Tomorrow' },
          { id: 'this_week', label: 'This week' },
          { id: 'spontaneous', label: 'Spontaneous' },
        ].map((pill) => {
          const active = datePreset === pill.id && !category;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => {
                setDatePreset(pill.id);
                if (pill.id === 'any') setCategory('');
              }}
              className="px-4 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--mv-cta-bg)' : 'var(--mv-bg-2)',
                color: active ? 'var(--mv-cta-fg)' : 'var(--mv-ink)',
                borderColor: active ? 'var(--mv-cta-bg)' : 'var(--mv-border)',
              }}
            >
              {pill.label}
            </button>
          );
        })}

        {categories.slice(0, 5).map((cat) => {
          const active = category === cat.slug;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(active ? '' : cat.slug)}
              className="px-4 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--mv-cta-bg)' : 'var(--mv-bg-2)',
                color: active ? 'var(--mv-cta-fg)' : 'var(--mv-ink)',
                borderColor: active ? 'var(--mv-cta-bg)' : 'var(--mv-border)',
              }}
            >
              {cat.name}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setFiltersModalOpen(true)}
          className="px-4 py-2 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer"
          style={{ borderColor: 'var(--mv-border)', color: 'var(--mv-ink)' }}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          More filters
        </button>
      </div>

      {/* Happening Soon Spontaneous Strip */}
      {spontaneous.length > 0 && datePreset === 'any' && !q && !category && (
        <div
          className="p-6 md:p-8 mb-12 rounded-2xl border grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
          style={{ backgroundColor: 'var(--mv-green-band)', borderColor: 'var(--mv-border)' }}
        >
          <div className="lg:col-span-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.13em] mb-1" style={{ color: 'var(--mv-ink)' }}>
              HAPPENING SOON
            </p>
            <h2 className="font-serif-display text-2xl md:text-3xl font-medium">
              Feeling spontaneous?
            </h2>
            <p className="text-xs mt-1" style={{ color: 'var(--mv-ink)' }}>
              Plans starting in the next three hours.
            </p>
          </div>
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {spontaneous.map((act, idx) => (
              <Link
                key={act.id}
                to={`/activities/${act.id}`}
                className="p-4 rounded-xl flex items-center justify-between gap-4 border transition-opacity hover:opacity-90"
                style={{ backgroundColor: 'var(--mv-card)', borderColor: 'var(--mv-border)' }}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className={idx === 0 ? 'mv-live-dot shrink-0' : 'mv-live-dot-olive shrink-0'} />
                  <div className="min-w-0">
                    <p className="font-serif-display text-lg font-semibold truncate">{act.title}</p>
                    <p className="text-xs truncate" style={{ color: 'var(--mv-body)' }}>
                      {act.areaLabel} · {act.spotsLeft} spots left
                    </p>
                  </div>
                </div>
                <span className="text-sm">→</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Results Header */}
      <div className="flex items-baseline justify-between mb-6">
        <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--mv-body)' }}>
          {data?.total ?? items.length} activities
        </p>
        {(coords || category || q || datePreset !== 'any' || timeOfDay) && (
          <button
            type="button"
            onClick={() => {
              setQ('');
              setCategory('');
              setDatePreset('any');
              setTimeOfDay('');
              setCoords(null);
              setSearchParams({});
            }}
            className="text-xs underline cursor-pointer"
            style={{ color: 'var(--mv-terra)' }}
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-80 animate-pulse" style={{ backgroundColor: 'var(--mv-bg-2)' }} />
          ))}
        </div>
      ) : isError ? (
        <div className="p-10 border text-center" style={{ borderColor: 'var(--mv-border)' }}>
          <p className="font-serif-display text-2xl mb-2">Unable to load activities</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
          >
            Retry
          </button>
        </div>
      ) : items.length === 0 ? (
        <div
          className="p-12 border text-center"
          style={{ borderColor: 'var(--mv-border)', backgroundColor: 'var(--mv-card)' }}
        >
          <p className="font-serif-display text-3xl mb-2">Nothing matches those filters yet.</p>
          <p className="text-sm mb-6" style={{ color: 'var(--mv-body)' }}>
            Try widening your radius, clearing filters, or starting your own plan.
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setQ('');
                setCategory('');
                setDatePreset('any');
                setRadiusKm(50);
              }}
              className="px-5 py-2.5 rounded-full border text-xs font-semibold cursor-pointer"
              style={{ borderColor: 'var(--mv-border)' }}
            >
              Widen search
            </button>
            <Link
              to="/create"
              className="px-5 py-2.5 rounded-full text-xs font-semibold"
              style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
            >
              Create an activity
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-12 items-start">
          {items.map((item, idx) => (
            <ActivityCard key={item.id} activity={item} tall={idx === 1} />
          ))}
        </div>
      )}

      {data && items.length < data.total && (
        <div className="mt-12 text-center">
          <button
            type="button"
            onClick={() => setLimit((prev) => prev + 24)}
            className="px-7 py-3 rounded-full border text-xs font-semibold cursor-pointer hover:opacity-80"
            style={{ borderColor: 'var(--mv-border)', color: 'var(--mv-ink)' }}
          >
            Load more activities ({items.length} of {data.total})
          </button>
        </div>
      )}

      {/* Location Modal */}
      <Modal
        open={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        subtitle="LOCATION"
        title="Find your neighbourhood"
      >
        <div className="space-y-4">
          <button
            type="button"
            onClick={handleUseDeviceLocation}
            className="w-full py-3 px-4 rounded-xl border flex items-center justify-center gap-2 text-sm font-semibold cursor-pointer"
            style={{ borderColor: 'var(--mv-terra)', color: 'var(--mv-terra)' }}
          >
            <LocateFixed className="w-4 h-4" />
            Use my current location
          </button>

          {geoError && (
            <p className="text-xs" style={{ color: 'var(--mv-danger)' }}>
              {geoError}
            </p>
          )}

          <div>
            <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--mv-body)' }}>
              Search radius: {radiusKm} km
            </label>
            <input
              type="range"
              min={1}
              max={100}
              value={radiusKm}
              onChange={(e) => setRadiusKm(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="space-y-2 pt-2">
            <p className="text-xs font-semibold" style={{ color: 'var(--mv-body)' }}>
              Or pick an area:
            </p>
            {AREA_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setCoords(preset);
                  setLocationModalOpen(false);
                }}
                className="w-full text-left px-4 py-2.5 rounded-xl border text-sm hover:opacity-80 cursor-pointer flex items-center justify-between"
                style={{ borderColor: 'var(--mv-border)' }}
              >
                <span>{preset.label}</span>
                <MapPin className="w-3.5 h-3.5" style={{ color: 'var(--mv-terra)' }} />
              </button>
            ))}
            {coords && (
              <button
                type="button"
                onClick={() => {
                  setCoords(null);
                  setLocationModalOpen(false);
                }}
                className="w-full text-center text-xs underline pt-2 cursor-pointer"
                style={{ color: 'var(--mv-body)' }}
              >
                Clear location filter
              </button>
            )}
          </div>
        </div>
      </Modal>

      {/* More Filters Modal */}
      <Modal
        open={filtersModalOpen}
        onClose={() => setFiltersModalOpen(false)}
        subtitle="REFINE"
        title="A plan that fits you"
      >
        <div className="space-y-5">
          <div>
            <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--mv-body)' }}>
              Time of day
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { id: '', label: 'Any time' },
                { id: 'morning', label: 'Morning (05–12)' },
                { id: 'afternoon', label: 'Afternoon (12–17)' },
                { id: 'evening', label: 'Evening (17–22)' },
                { id: 'night', label: 'Night (22–05)' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTimeOfDay(t.id)}
                  className="px-3.5 py-2 rounded-full text-xs font-semibold border cursor-pointer"
                  style={{
                    backgroundColor: timeOfDay === t.id ? 'var(--mv-ink)' : 'transparent',
                    color: timeOfDay === t.id ? 'var(--mv-bg)' : 'var(--mv-ink)',
                    borderColor: 'var(--mv-border)',
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--mv-body)' }}>
              Sort by
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'soonest' as const, label: 'Soonest' },
                { id: 'nearest' as const, label: 'Nearest' },
                { id: 'newest' as const, label: 'Newest' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSort(s.id)}
                  className="px-3.5 py-2 rounded-full text-xs font-semibold border cursor-pointer"
                  style={{
                    backgroundColor: sort === s.id ? 'var(--mv-ink)' : 'transparent',
                    color: sort === s.id ? 'var(--mv-bg)' : 'var(--mv-ink)',
                    borderColor: 'var(--mv-border)',
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setFiltersModalOpen(false)}
            className="w-full py-3 rounded-full text-sm font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
          >
            Apply filters
          </button>
        </div>
      </Modal>
    </div>
  );
}
