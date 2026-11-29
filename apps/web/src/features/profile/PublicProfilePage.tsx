import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Calendar, MapPin, Users } from 'lucide-react';
import { api } from '../../lib/api';
import { formatActivityDate, formatActivityTime } from '../../lib/presets';

interface PublicProfileResponse {
  id: string;
  displayName: string;
  username: string;
  bio: string | null;
  avatarUrl: string | null;
  interests: string[];
  gender: string | null;
  memberSince: string;
  completedCount: number;
  upcomingHosted: Array<{
    id: string;
    title: string;
    category: { name: string };
    startAt: string;
    areaLabel: string;
    spotsLeft: number;
    coverUrl: string | null;
  }>;
}

export function PublicProfilePage() {
  const { username } = useParams<{ username: string }>();

  const { data: profile, isLoading, isError } = useQuery({
    queryKey: ['user', username],
    queryFn: () => api.get<PublicProfileResponse>(`/users/${username}`),
    enabled: Boolean(username),
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="h-64 animate-pulse" style={{ backgroundColor: 'var(--mv-bg-2)' }} />
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-serif-display text-4xl mb-3">Member not found.</h1>
        <Link to="/discover" className="underline text-sm" style={{ color: 'var(--mv-terra)' }}>
          Back to discover
        </Link>
      </div>
    );
  }

  const memberMonth = new Date(profile.memberSince).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-24 md:pb-16">
      <Link
        to="/discover"
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest mb-8"
        style={{ color: 'var(--mv-body)' }}
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to discover
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start mb-14">
        <div className="md:col-span-4">
          <div
            className="w-52 h-64 mx-auto md:mx-0 overflow-hidden mv-profile-arch border flex items-center justify-center"
            style={{ borderColor: 'var(--mv-border)', backgroundColor: 'var(--mv-rose)' }}
          >
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.displayName}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="font-serif-display text-6xl font-medium">
                {profile.displayName[0]?.toUpperCase()}
              </span>
            )}
          </div>
        </div>

        <div className="md:col-span-8">
          <p className="mv-eyebrow mb-1">@{profile.username}</p>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-medium mb-3">
            {profile.displayName}
          </h1>
          <p className="text-xs mb-4" style={{ color: 'var(--mv-body)' }}>
            Member since {memberMonth} · {profile.completedCount} completed activities
            {profile.gender ? ` · ${profile.gender.toLowerCase().replace('_', ' ')}` : ''}
          </p>
          {profile.bio && (
            <p className="text-base leading-relaxed mb-5" style={{ color: 'var(--mv-body)' }}>
              {profile.bio}
            </p>
          )}
          {profile.interests.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {profile.interests.map((interest) => (
                <span
                  key={interest}
                  className="px-3 py-1 rounded-full border text-xs"
                  style={{ borderColor: 'var(--mv-border)', backgroundColor: 'var(--mv-card)' }}
                >
                  {interest}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <section>
        <p className="mv-eyebrow mb-2">UPCOMING HOSTED</p>
        <h2 className="font-serif-display text-3xl font-medium mb-6">
          Plans hosted by {profile.displayName}
        </h2>
        {profile.upcomingHosted.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--mv-body)' }}>
            No upcoming public activities right now.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {profile.upcomingHosted.map((a) => (
              <Link
                key={a.id}
                to={`/activities/${a.id}`}
                className="p-5 border block transition-opacity hover:opacity-85"
                style={{ backgroundColor: 'var(--mv-card)', borderColor: 'var(--mv-border)' }}
              >
                <p className="mv-eyebrow mb-1">{a.category.name}</p>
                <h3 className="font-serif-display text-2xl font-medium mb-2">{a.title}</h3>
                <div className="flex flex-wrap items-center gap-4 text-xs" style={{ color: 'var(--mv-body)' }}>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatActivityDate(a.startAt)}, {formatActivityTime(a.startAt)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {a.areaLabel}
                  </span>
                  <span className="inline-flex items-center gap-1" style={{ color: 'var(--mv-olive)' }}>
                    <Users className="w-3.5 h-3.5" />
                    {a.spotsLeft} spots left
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
