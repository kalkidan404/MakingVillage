import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users } from 'lucide-react';
import type { ActivityCardDto } from '../../lib/types';
import {
  CATEGORY_GRADIENTS,
  formatActivityDate,
  formatActivityTime,
} from '../../lib/presets';
import { formatDistanceLabel } from '@makevillage/shared';

interface ActivityCardProps {
  activity: ActivityCardDto;
  tall?: boolean;
}

export function ActivityCard({ activity, tall = false }: ActivityCardProps) {
  const dateStr = formatActivityDate(activity.startAt);
  const timeStr = formatActivityTime(activity.startAt);
  const distLabel = formatDistanceLabel(activity.distanceKmRounded);
  const gradient =
    CATEGORY_GRADIENTS[activity.category.slug] ??
    'linear-gradient(135deg, #B97868 0%, #38302D 100%)';

  return (
    <Link
      to={`/activities/${activity.id}`}
      className="group block rounded-2xl border p-3.5 transition-all duration-200 hover:-translate-y-1"
      style={{
        backgroundColor: 'var(--mv-card)',
        borderColor: 'var(--mv-border)',
        boxShadow: 'var(--mv-shadow-card)',
      }}
    >
      <div
        className={`relative overflow-hidden rounded-xl mb-3.5 ${tall ? 'h-[320px] md:h-[420px]' : 'h-[220px] md:h-[240px]'}`}
        style={{
          background: activity.coverUrl ? 'var(--mv-bg-2)' : gradient,
        }}
      >
        {activity.coverUrl ? (
          <img
            src={activity.coverUrl}
            alt={activity.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-white/90">
            <Calendar className="w-10 h-10 mb-2 opacity-80" />
            <span className="text-xs uppercase tracking-widest font-semibold opacity-80">
              {activity.category.name}
            </span>
          </div>
        )}

        <span
          className="absolute top-3 left-3 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] rounded-full border"
          style={{
            backgroundColor: 'var(--mv-card)',
            borderColor: 'var(--mv-border)',
            color: 'var(--mv-ink)',
          }}
        >
          {activity.category.name}
        </span>

        {activity.state !== 'OPEN' && (
          <span
            className="absolute top-3.5 right-3.5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] rounded-full"
            style={{
              backgroundColor: 'var(--mv-ink)',
              color: 'var(--mv-bg)',
            }}
          >
            {activity.state}
          </span>
        )}
      </div>

      <p className="text-[11px] font-bold uppercase tracking-[0.11em] mb-1.5" style={{ color: 'var(--mv-terra)' }}>
        {dateStr}, {timeStr} · {activity.areaLabel}
      </p>

      <h3
        className="font-serif-display text-2xl font-semibold leading-tight mb-2.5 group-hover:underline decoration-1 underline-offset-4"
        style={{ color: 'var(--mv-ink)' }}
      >
        {activity.title}
      </h3>

      <div
        className="flex items-center justify-between text-xs pt-2 border-t"
        style={{ color: 'var(--mv-body)', borderColor: 'var(--mv-border)' }}
      >
        <span className="truncate pr-2">Hosted by {activity.host.displayName}</span>
        <div className="flex items-center gap-3 shrink-0">
          {distLabel && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {distLabel}
            </span>
          )}
          <span
            className="inline-flex items-center gap-1 font-semibold"
            style={{ color: activity.spotsLeft > 0 ? 'var(--mv-olive)' : 'var(--mv-body)' }}
          >
            <Users className="w-3 h-3" />
            {activity.spotsLeft === 1 ? '1 spot left' : `${activity.spotsLeft} spots left`}
          </span>
        </div>
      </div>
    </Link>
  );
}
