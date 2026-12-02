import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Calendar, MapPin, Search, Users } from 'lucide-react';
import { api } from '../../lib/api';
import type { ActivityCardDto, CategoryDto } from '../../lib/types';
import { AREA_PRESETS, formatActivityDate, formatActivityTime } from '../../lib/presets';
import { ActivityCard } from '../../components/ui/ActivityCard';
import { useAuth } from '../../app/AuthContext';

export function HomePage() {
  const navigate = useNavigate();
  const { user, openAuthModal } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPresetIdx, setSelectedPresetIdx] = useState(0);

  const {
    data: activitiesData,
    isLoading: activitiesLoading,
    isError: activitiesError,
    refetch: refetchActivities,
  } = useQuery({
    queryKey: ['activities', 'home'],
    queryFn: () => api.get<{ items: ActivityCardDto[]; total: number }>('/activities?limit=6'),
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get<{ items: CategoryDto[] }>('/categories'),
  });

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const preset = AREA_PRESETS[selectedPresetIdx] ?? AREA_PRESETS[0]!;
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    params.set('lat', String(preset.lat));
    params.set('lng', String(preset.lng));
    params.set('area', preset.label);
    navigate(`/discover?${params.toString()}`);
  };

  const featured = activitiesData?.items ?? [];
  const categories = categoriesData?.items ?? [];

  return (
    <div className="pb-20 md:pb-0">
      {/* Clean Green & Cream Dashboard Entry (No Decorative Hero Image) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 md:pt-14 md:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left: Typography + Search Bar */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <p className="mv-eyebrow mb-4">GOOD THINGS HAPPEN TOGETHER.</p>
              <h1 className="font-serif-display text-5xl sm:text-6xl lg:text-[72px] font-medium leading-[0.9] tracking-[-0.03em] mb-5">
                There’s more to do when you{' '}
                <em className="italic font-medium" style={{ color: 'var(--mv-terra)' }}>
                  do it together.
                </em>
              </h1>
              <p
                className="text-base md:text-lg leading-relaxed max-w-xl mb-8"
                style={{ color: 'var(--mv-body)' }}
              >
                Find people nearby who are up for the same things you are — from a morning coffee
                to a weekend walk in the park.
              </p>
            </div>

            {/* Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="flex flex-col sm:flex-row items-stretch sm:items-center border rounded-2xl overflow-hidden"
              style={{
                backgroundColor: 'var(--mv-card)',
                borderColor: 'var(--mv-border)',
                boxShadow: 'var(--mv-shadow-search)',
              }}
            >
              <div
                className="flex-1 px-5 py-3.5 border-b sm:border-b-0 sm:border-r"
                style={{ borderColor: 'var(--mv-border)' }}
              >
                <label
                  className="block text-[10px] font-bold uppercase tracking-[0.12em]"
                  style={{ color: 'var(--mv-body)' }}
                >
                  I feel like
                </label>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Coffee, a walk, something new..."
                  className="w-full bg-transparent text-sm mt-1 focus:outline-none"
                  style={{ color: 'var(--mv-ink)' }}
                />
              </div>

              <div className="sm:w-52 px-5 py-3.5 flex items-center gap-2.5">
                <MapPin className="w-4 h-4 shrink-0" style={{ color: 'var(--mv-terra)' }} />
                <div className="flex-1 min-w-0">
                  <label
                    className="block text-[10px] font-bold uppercase tracking-[0.12em]"
                    style={{ color: 'var(--mv-body)' }}
                  >
                    Near
                  </label>
                  <select
                    value={selectedPresetIdx}
                    onChange={(e) => setSelectedPresetIdx(Number(e.target.value))}
                    className="w-full bg-transparent text-sm mt-0.5 focus:outline-none cursor-pointer"
                    style={{ color: 'var(--mv-ink)' }}
                  >
                    {AREA_PRESETS.map((p, idx) => (
                      <option key={p.label} value={idx} style={{ backgroundColor: 'var(--mv-card)' }}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="px-7 py-4 sm:py-5 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-90 cursor-pointer shrink-0"
                style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
              >
                <Search className="w-4 h-4" />
                Explore
              </button>
            </form>
          </div>

          {/* Right: Green-and-Cream Live Village Snapshot (No Stock Image) */}
          <aside
            className="lg:col-span-5 p-6 sm:p-7 rounded-2xl border flex flex-col justify-between"
            style={{
              backgroundColor: 'var(--mv-green-band)',
              borderColor: 'var(--mv-border)',
              boxShadow: 'var(--mv-shadow-card)',
            }}
          >
            <div className="flex items-center justify-between gap-3 mb-5">
              <div>
                <p
                  className="text-[11px] font-bold uppercase tracking-[0.13em]"
                  style={{ color: 'var(--mv-ink)' }}
                >
                  HAPPENING NEARBY
                </p>
                <h2 className="font-serif-display text-2xl sm:text-3xl font-medium mt-0.5">
                  Coming up soon
                </h2>
              </div>
              <span
                className="px-3 py-1 rounded-full text-xs font-semibold"
                style={{ backgroundColor: 'var(--mv-card)', color: 'var(--mv-ink)' }}
              >
                {activitiesData?.total ?? featured.length} open
              </span>
            </div>

            <div className="space-y-3">
              {activitiesLoading ? (
                [1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-20 rounded-xl animate-pulse"
                    style={{ backgroundColor: 'var(--mv-card)' }}
                  />
                ))
              ) : featured.slice(0, 3).length > 0 ? (
                featured.slice(0, 3).map((act, idx) => (
                  <Link
                    key={act.id}
                    to={`/activities/${act.id}`}
                    className="block p-4 rounded-xl border transition-transform hover:-translate-y-0.5"
                    style={{
                      backgroundColor: 'var(--mv-card)',
                      borderColor: 'var(--mv-border)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {idx === 0 && (
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: 'var(--mv-mustard)' }}
                            />
                          )}
                          <span
                            className="text-[10px] font-bold uppercase tracking-[0.11em]"
                            style={{ color: 'var(--mv-terra)' }}
                          >
                            {act.category.name} · {formatActivityDate(act.startAt)},{' '}
                            {formatActivityTime(act.startAt)}
                          </span>
                        </div>
                        <p className="font-serif-display text-xl font-semibold truncate">
                          {act.title}
                        </p>
                        <p className="text-xs mt-0.5" style={{ color: 'var(--mv-body)' }}>
                          {act.areaLabel}
                        </p>
                      </div>
                      <span
                        className="inline-flex items-center gap-1 text-xs font-semibold shrink-0 pt-1"
                        style={{ color: 'var(--mv-terra)' }}
                      >
                        <Users className="w-3.5 h-3.5" />
                        {act.spotsLeft} left
                      </span>
                    </div>
                  </Link>
                ))
              ) : (
                <div
                  className="p-5 rounded-xl border text-sm"
                  style={{ backgroundColor: 'var(--mv-card)', borderColor: 'var(--mv-border)' }}
                >
                  <p className="font-serif-display text-xl mb-1">Start the first gathering</p>
                  <p className="text-xs" style={{ color: 'var(--mv-body)' }}>
                    Be the first to post a plan in your neighbourhood.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-5 pt-4 border-t flex items-center justify-between text-xs font-semibold" style={{ borderColor: 'var(--mv-border)' }}>
              <Link to="/discover" className="inline-flex items-center gap-1.5 hover:underline">
                Browse all activities <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => {
                  if (!user) openAuthModal('register', () => navigate('/create'));
                  else navigate('/create');
                }}
                className="px-4 py-2 rounded-full cursor-pointer"
                style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
              >
                + Host a plan
              </button>
            </div>
          </aside>
        </div>
      </section>

      {/* Around you (Pale Sage Band with Light Cream Cards) */}
      <section style={{ backgroundColor: 'var(--mv-bg-2)' }} className="py-14 md:py-20 border-y" >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="mv-eyebrow mb-2">AROUND YOU</p>
              <h2 className="font-serif-display text-4xl md:text-5xl font-medium leading-tight">
                Plans worth leaving the house for.
              </h2>
            </div>
            <Link
              to="/discover"
              className="inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4"
              style={{ color: 'var(--mv-ink)' }}
            >
              See everything <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {activitiesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-80 rounded-2xl animate-pulse"
                  style={{ backgroundColor: 'var(--mv-card)' }}
                />
              ))}
            </div>
          ) : activitiesError ? (
            <div
              className="p-10 border rounded-2xl text-center"
              style={{ borderColor: 'var(--mv-border)', backgroundColor: 'var(--mv-card)' }}
            >
              <p className="font-serif-display text-2xl mb-2">
                Unable to load nearby plans right now.
              </p>
              <p className="text-xs mb-4" style={{ color: 'var(--mv-body)' }}>
                Make sure the API server and database are running.
              </p>
              <button
                type="button"
                onClick={() => refetchActivities()}
                className="px-5 py-2 rounded-full text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
              >
                Retry
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-10 items-start">
              {featured.slice(0, 6).map((item, idx) => (
                <ActivityCard key={item.id} activity={item} tall={idx === 2} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Category Explorer (Muted Leafy Green Band with Cream Rows) */}
      <section style={{ backgroundColor: 'var(--mv-green-band)' }} className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mb-10">
            <p
              className="text-[11px] font-bold uppercase tracking-[0.13em] mb-2"
              style={{ color: 'var(--mv-ink)' }}
            >
              BROWSE BY MOOD
            </p>
            <h2 className="font-serif-display text-4xl md:text-5xl font-medium">
              Find your people. Make something happen.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {categories.slice(0, 6).map((cat, index) => (
              <Link
                key={cat.id}
                to={`/discover?category=${cat.slug}`}
                className="p-5 rounded-xl border flex items-center justify-between gap-4 group transition-transform hover:-translate-y-0.5"
                style={{
                  backgroundColor: 'var(--mv-card)',
                  borderColor: 'var(--mv-border)',
                }}
              >
                <div className="flex items-baseline gap-4">
                  <span
                    className="text-xs font-bold tracking-widest"
                    style={{ color: 'var(--mv-terra)' }}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="font-serif-display text-2xl md:text-3xl font-medium">
                    {cat.name}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs" style={{ color: 'var(--mv-body)' }}>
                  <span>{cat.upcomingCount ?? 0} upcoming</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works (Cream Background with Pale Sage Cards) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <p className="mv-eyebrow mb-2">HOW IT WORKS</p>
        <h2 className="font-serif-display text-4xl md:text-5xl font-medium mb-12">
          Simple by design.
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              num: '01',
              title: 'Discover nearby',
              desc: 'Browse real plans happening around your neighbourhood. Public discovery always protects exact addresses.',
            },
            {
              num: '02',
              title: 'Request to join',
              desc: 'Send a short note to the host. No endless group chats or social feeds — just genuine interest.',
            },
            {
              num: '03',
              title: 'Meet up',
              desc: 'Once the host accepts your request, the exact meeting point unlocks so you know where to go.',
            },
          ].map((step) => (
            <div
              key={step.num}
              className="p-8 border rounded-2xl"
              style={{
                borderColor: 'var(--mv-border)',
                backgroundColor: 'var(--mv-bg-2)',
                boxShadow: 'var(--mv-shadow-card)',
              }}
            >
              <span
                className="inline-flex items-center gap-2 text-xs font-bold tracking-widest"
                style={{ color: 'var(--mv-terra)' }}
              >
                <Calendar className="w-3.5 h-3.5" style={{ color: 'var(--mv-mustard)' }} />
                {step.num}
              </span>
              <h3 className="font-serif-display text-2xl font-semibold mt-3 mb-2">{step.title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--mv-body)' }}>
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Closing CTA (Deep Olive Green Banner) */}
      <section style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }} className="py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.15em] opacity-90 mb-3">
            READY WHEN YOU ARE
          </p>
          <h2 className="font-serif-display text-4xl md:text-5xl font-medium mb-6">
            Got something in mind? Put it on the map.
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => {
                if (!user) openAuthModal('register', () => navigate('/create'));
                else navigate('/create');
              }}
              className="px-7 py-3.5 rounded-full text-sm font-semibold cursor-pointer transition-opacity hover:opacity-90"
              style={{ backgroundColor: 'var(--mv-mustard)', color: '#304332' }}
            >
              Start a plan
            </button>
            <Link
              to="/discover"
              className="px-7 py-3.5 rounded-full text-sm font-semibold border border-current/40 hover:opacity-85 transition-opacity"
            >
              Browse nearby
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        className="border-t py-10"
        style={{ backgroundColor: 'var(--mv-bg-2)', borderColor: 'var(--mv-border)' }}
      >
        <div
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs"
          style={{ color: 'var(--mv-body)' }}
        >
          <span className="font-serif-display text-lg font-semibold" style={{ color: 'var(--mv-ink)' }}>
            Kindred
          </span>
          <p>Good things happen together. © {new Date().getFullYear()} Kindred.</p>
        </div>
      </footer>
    </div>
  );
}
