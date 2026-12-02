import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Plus, Users } from 'lucide-react';
import { api } from '../../lib/api';
import { formatActivityTime, formatShortMonthDay } from '../../lib/presets';
import { useAuth } from '../../app/AuthContext';

interface MyActivitiesResponse {
  hosting: Array<{
    id: string;
    title: string;
    startAt: string;
    endAt: string;
    areaLabel: string;
    coverUrl: string | null;
    spotsNeeded: number;
    acceptedCount: number;
    spotsLeft: number;
    status: string;
    state: string;
    pendingRequestsCount: number;
    category: { name: string };
  }>;
  participations: Array<{
    participationId: string;
    status: string;
    activity: {
      id: string;
      title: string;
      startAt: string;
      endAt: string;
      areaLabel: string;
      coverUrl: string | null;
      spotsNeeded: number;
      acceptedCount: number;
      status: string;
      state: string;
      category: { name: string };
      host: { displayName: string };
    };
  }>;
}

type TabKey = 'upcoming' | 'hosting' | 'pending' | 'past';

export function MyActivitiesPage() {
  const { user, openAuthModal } = useAuth();
  const [tab, setTab] = useState<TabKey>('upcoming');

  const { data, isLoading } = useQuery({
    queryKey: ['me', 'activities'],
    queryFn: () => api.get<MyActivitiesResponse>('/me/activities'),
    enabled: Boolean(user),
  });

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <p className="mv-eyebrow mb-2">YOUR PLANS</p>
        <h1 className="font-serif-display text-4xl mb-4">Sign in to view your activities.</h1>
        <button
          type="button"
          onClick={() => openAuthModal('login')}
          className="px-7 py-3 rounded-full text-sm font-semibold cursor-pointer"
          style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
        >
          Sign in
        </button>
      </div>
    );
  }

  const now = new Date();
  const hosting = data?.hosting ?? [];
  const participations = data?.participations ?? [];

  const upcomingHosting = hosting.filter(
    (a) => a.status === 'PUBLISHED' && new Date(a.endAt) > now
  );
  const upcomingAccepted = participations.filter(
    (p) =>
      p.status === 'ACCEPTED' &&
      p.activity.status === 'PUBLISHED' &&
      new Date(p.activity.endAt) > now
  );
  const pending = participations.filter((p) => p.status === 'PENDING');
  const past = [
    ...hosting
      .filter((a) => a.status !== 'PUBLISHED' || new Date(a.endAt) <= now)
      .map((a) => ({ kind: 'host' as const, item: a })),
    ...participations
      .filter(
        (p) =>
          p.status !== 'PENDING' &&
          (p.activity.status !== 'PUBLISHED' || new Date(p.activity.endAt) <= now || p.status !== 'ACCEPTED')
      )
      .map((p) => ({ kind: 'part' as const, item: p })),
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 pb-24 md:pb-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="mv-eyebrow mb-2">YOUR PLANS</p>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-medium">My activities</h1>
        </div>
        <Link
          to="/create"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold self-start"
          style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
        >
          <Plus className="w-4 h-4" /> Create activity
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b mb-8 overflow-x-auto" style={{ borderColor: 'var(--mv-border)' }}>
        {[
          { id: 'upcoming' as const, label: 'Upcoming', count: upcomingHosting.length + upcomingAccepted.length },
          { id: 'hosting' as const, label: 'Hosting', count: hosting.length },
          { id: 'pending' as const, label: 'Pending', count: pending.length },
          { id: 'past' as const, label: 'Past & closed', count: past.length },
        ].map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className="pb-3 text-sm font-semibold relative whitespace-nowrap flex items-center gap-2 cursor-pointer"
              style={{ color: active ? 'var(--mv-ink)' : 'var(--mv-body)' }}
            >
              <span>{t.label}</span>
              {t.count > 0 && (
                <span
                  className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                  style={{
                    backgroundColor: active ? 'var(--mv-cta-bg)' : 'var(--mv-bg-2)',
                    color: active ? 'var(--mv-cta-fg)' : 'var(--mv-body)',
                  }}
                >
                  {t.count}
                </span>
              )}
              {active && (
                <span
                  className="absolute left-0 right-0 bottom-0 h-0.5"
                  style={{ backgroundColor: 'var(--mv-terra)' }}
                />
              )}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse" style={{ backgroundColor: 'var(--mv-bg-2)' }} />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {tab === 'upcoming' && (
            <>
              {upcomingAccepted.map((p) => {
                const { day, month } = formatShortMonthDay(p.activity.startAt);
                return (
                  <div
                    key={p.participationId}
                    className="p-5 border rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    style={{
                      backgroundColor: 'var(--mv-card)',
                      borderColor: 'var(--mv-border)',
                      boxShadow: 'var(--mv-shadow-card)',
                    }}
                  >
                    <div className="flex items-center gap-5">
                      <div className="text-center pr-5 border-r shrink-0" style={{ borderColor: 'var(--mv-border)' }}>
                        <p className="font-serif-display text-3xl font-medium leading-none">{day}</p>
                        <p className="text-[10px] font-bold tracking-widest mt-1" style={{ color: 'var(--mv-body)' }}>
                          {month}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest mb-1" style={{ color: 'var(--mv-terra)' }}>
                          ACCEPTED · {formatActivityTime(p.activity.startAt)}
                        </p>
                        <Link
                          to={`/activities/${p.activity.id}`}
                          className="font-serif-display text-2xl font-medium hover:underline"
                        >
                          {p.activity.title}
                        </Link>
                        <p className="text-xs mt-1 flex items-center gap-1.5" style={{ color: 'var(--mv-body)' }}>
                          <MapPin className="w-3.5 h-3.5" style={{ color: 'var(--mv-olive)' }} />
                          {p.activity.areaLabel} · Exact location available
                        </p>
                      </div>
                    </div>
                    <Link
                      to={`/activities/${p.activity.id}`}
                      className="px-5 py-2.5 rounded-full border text-xs font-semibold self-start sm:self-center"
                      style={{ borderColor: 'var(--mv-border)' }}
                    >
                      View details
                    </Link>
                  </div>
                );
              })}

              {upcomingHosting.map((a) => {
                const { day, month } = formatShortMonthDay(a.startAt);
                return (
                  <div
                    key={a.id}
                    className="p-5 border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    style={{ backgroundColor: 'var(--mv-card)', borderColor: 'var(--mv-border)' }}
                  >
                    <div className="flex items-center gap-5">
                      <div className="text-center pr-5 border-r shrink-0" style={{ borderColor: 'var(--mv-border)' }}>
                        <p className="font-serif-display text-3xl font-medium leading-none">{day}</p>
                        <p className="text-[10px] font-bold tracking-widest mt-1" style={{ color: 'var(--mv-body)' }}>
                          {month}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest mb-1" style={{ color: 'var(--mv-plum)' }}>
                          YOU’RE HOSTING · {a.pendingRequestsCount} PENDING{' '}
                          {a.pendingRequestsCount === 1 ? 'REQUEST' : 'REQUESTS'}
                        </p>
                        <Link
                          to={`/activities/${a.id}/manage`}
                          className="font-serif-display text-2xl font-medium hover:underline"
                        >
                          {a.title}
                        </Link>
                        <p className="text-xs mt-1 flex items-center gap-1.5" style={{ color: 'var(--mv-body)' }}>
                          <Users className="w-3.5 h-3.5" />
                          {a.acceptedCount} of {a.spotsNeeded} spots filled
                        </p>
                      </div>
                    </div>
                    <Link
                      to={`/activities/${a.id}/manage`}
                      className="px-5 py-2.5 rounded-full text-xs font-semibold self-start sm:self-center"
                      style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
                    >
                      {a.pendingRequestsCount > 0 ? 'Review requests' : 'Manage'}
                    </Link>
                  </div>
                );
              })}

              {upcomingAccepted.length === 0 && upcomingHosting.length === 0 && (
                <div className="p-12 border text-center" style={{ borderColor: 'var(--mv-border)', backgroundColor: 'var(--mv-card)' }}>
                  <p className="font-serif-display text-2xl mb-2">Good plans start with a hello.</p>
                  <p className="text-sm mb-5" style={{ color: 'var(--mv-body)' }}>
                    You don’t have any upcoming plans yet.
                  </p>
                  <Link
                    to="/discover"
                    className="px-6 py-2.5 rounded-full text-xs font-semibold inline-block"
                    style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
                  >
                    Explore activities
                  </Link>
                </div>
              )}
            </>
          )}

          {tab === 'hosting' && (
            <>
              {hosting.map((a) => {
                const { day, month } = formatShortMonthDay(a.startAt);
                return (
                  <div
                    key={a.id}
                    className="p-5 border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    style={{ backgroundColor: 'var(--mv-card)', borderColor: 'var(--mv-border)' }}
                  >
                    <div className="flex items-center gap-5">
                      <div className="text-center pr-5 border-r shrink-0" style={{ borderColor: 'var(--mv-border)' }}>
                        <p className="font-serif-display text-3xl font-medium leading-none">{day}</p>
                        <p className="text-[10px] font-bold tracking-widest mt-1" style={{ color: 'var(--mv-body)' }}>
                          {month}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest mb-1" style={{ color: 'var(--mv-plum)' }}>
                          {a.state} · {a.pendingRequestsCount} PENDING
                        </p>
                        <Link to={`/activities/${a.id}/manage`} className="font-serif-display text-2xl font-medium hover:underline">
                          {a.title}
                        </Link>
                        <p className="text-xs mt-1" style={{ color: 'var(--mv-body)' }}>
                          {a.acceptedCount} of {a.spotsNeeded} spots filled · {a.areaLabel}
                        </p>
                      </div>
                    </div>
                    <Link
                      to={`/activities/${a.id}/manage`}
                      className="px-5 py-2.5 rounded-full text-xs font-semibold self-start sm:self-center"
                      style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
                    >
                      Manage
                    </Link>
                  </div>
                );
              })}
              {hosting.length === 0 && (
                <p className="text-sm py-8 text-center" style={{ color: 'var(--mv-body)' }}>
                  You haven’t hosted any activities yet.
                </p>
              )}
            </>
          )}

          {tab === 'pending' && (
            <>
              {pending.map((p) => {
                const { day, month } = formatShortMonthDay(p.activity.startAt);
                return (
                  <div
                    key={p.participationId}
                    className="p-5 border rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    style={{
                      backgroundColor: 'var(--mv-card)',
                      borderColor: 'var(--mv-border)',
                      boxShadow: 'var(--mv-shadow-card)',
                    }}
                  >
                    <div className="flex items-center gap-5">
                      <div className="text-center pr-5 border-r shrink-0" style={{ borderColor: 'var(--mv-border)' }}>
                        <p className="font-serif-display text-3xl font-medium leading-none">{day}</p>
                        <p className="text-[10px] font-bold tracking-widest mt-1" style={{ color: 'var(--mv-body)' }}>
                          {month}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-widest mb-1" style={{ color: 'var(--mv-olive)' }}>
                          AWAITING HOST APPROVAL
                        </p>
                        <Link to={`/activities/${p.activity.id}`} className="font-serif-display text-2xl font-medium hover:underline">
                          {p.activity.title}
                        </Link>
                        <p className="text-xs mt-1" style={{ color: 'var(--mv-body)' }}>
                          Hosted by {p.activity.host.displayName} · {p.activity.areaLabel}
                        </p>
                      </div>
                    </div>
                    <Link
                      to={`/activities/${p.activity.id}`}
                      className="px-5 py-2.5 rounded-full border text-xs font-semibold self-start sm:self-center"
                      style={{ borderColor: 'var(--mv-border)' }}
                    >
                      View activity
                    </Link>
                  </div>
                );
              })}
              {pending.length === 0 && (
                <p className="text-sm py-8 text-center" style={{ color: 'var(--mv-body)' }}>
                  No pending join requests.
                </p>
              )}
            </>
          )}

          {tab === 'past' && (
            <>
              {past.map((entry, idx) => {
                const act = entry.kind === 'host' ? entry.item : entry.item.activity;
                const statusLabel = entry.kind === 'host' ? entry.item.status : entry.item.status;
                return (
                  <div
                    key={`${act.id}-${idx}`}
                    className="p-5 border flex items-center justify-between gap-4 opacity-80"
                    style={{ backgroundColor: 'var(--mv-card)', borderColor: 'var(--mv-border)' }}
                  >
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: 'var(--mv-body)' }}>
                        {statusLabel}
                      </p>
                      <Link to={`/activities/${act.id}`} className="font-serif-display text-xl font-medium hover:underline">
                        {act.title}
                      </Link>
                    </div>
                    <Link to={`/activities/${act.id}`} className="text-xs underline" style={{ color: 'var(--mv-body)' }}>
                      Open
                    </Link>
                  </div>
                );
              })}
              {past.length === 0 && (
                <p className="text-sm py-8 text-center" style={{ color: 'var(--mv-body)' }}>
                  No past activities yet.
                </p>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
