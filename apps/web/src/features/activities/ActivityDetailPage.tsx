import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ExternalLink,
  Lock,
  MapPin,
  Share2,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { api } from '../../lib/api';
import type { ActivityDetailDto, PrivateLocationDto } from '../../lib/types';
import {
  CATEGORY_GRADIENTS,
  formatActivityDate,
  formatActivityTime,
} from '../../lib/presets';
import { useAuth } from '../../app/AuthContext';
import { useToast } from '../../app/ToastContext';
import { Modal } from '../../components/ui/Modal';

export function ActivityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, openAuthModal } = useAuth();
  const { showToast } = useToast();

  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [note, setNote] = useState('');
  const [confirmAdult, setConfirmAdult] = useState(true);

  const { data: activity, isLoading, isError } = useQuery({
    queryKey: ['activity', id],
    queryFn: () => api.get<ActivityDetailDto>(`/activities/${id}`),
    enabled: Boolean(id),
  });

  const canSeePrivate = Boolean(
    activity && (activity.viewer.isHost || activity.viewer.isAccepted) && activity.status !== 'CANCELLED'
  );

  const { data: privateLoc } = useQuery({
    queryKey: ['activity', id, 'private-location'],
    queryFn: () => api.get<PrivateLocationDto>(`/activities/${id}/private-location`),
    enabled: canSeePrivate,
  });

  const joinMutation = useMutation({
    mutationFn: () => api.post(`/activities/${id}/join-requests`, { note: note.trim() || undefined, confirmAdult }),
    onSuccess: async () => {
      setJoinModalOpen(false);
      setNote('');
      showToast('Request sent! The host will review it soon.');
      await queryClient.invalidateQueries({ queryKey: ['activity', id] });
    },
    onError: (err) => {
      showToast(err instanceof Error ? err.message : 'Unable to send request', 'error');
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: (participationId: string) => api.post(`/participations/${participationId}/withdraw`),
    onSuccess: async () => {
      showToast('Your request has been withdrawn.');
      await queryClient.invalidateQueries({ queryKey: ['activity', id] });
    },
    onError: (err) => {
      showToast(err instanceof Error ? err.message : 'Unable to withdraw', 'error');
    },
  });

  const leaveMutation = useMutation({
    mutationFn: (participationId: string) => api.post(`/participations/${participationId}/leave`),
    onSuccess: async () => {
      showToast('You have left this activity.');
      await queryClient.invalidateQueries({ queryKey: ['activity', id] });
    },
    onError: (err) => {
      showToast(err instanceof Error ? err.message : 'Unable to leave', 'error');
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="h-96 animate-pulse mb-8" style={{ backgroundColor: 'var(--mv-bg-2)' }} />
      </div>
    );
  }

  if (isError || !activity) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-serif-display text-4xl mb-3">This activity isn’t available.</h1>
        <Link to="/discover" className="underline text-sm" style={{ color: 'var(--mv-terra)' }}>
          Back to discover
        </Link>
      </div>
    );
  }

  const totalCapacity = activity.existingCount + activity.spotsNeeded;
  const filledTotal = activity.existingCount + activity.acceptedCount;
  const gradient =
    CATEGORY_GRADIENTS[activity.category.slug] ??
    'linear-gradient(135deg, #B97868 0%, #38302D 100%)';

  const handleRequestClick = () => {
    if (!user) {
      openAuthModal('login', () => setJoinModalOpen(true));
      return;
    }
    setJoinModalOpen(true);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 pb-28 md:pb-20">
      <div className="flex items-center justify-between gap-4 mb-6">
        <Link
          to="/discover"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest hover:opacity-75"
          style={{ color: 'var(--mv-body)' }}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to discover
        </Link>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(window.location.href).catch(() => {});
            showToast('Activity link copied to clipboard.');
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-semibold cursor-pointer hover:opacity-80"
          style={{ borderColor: 'var(--mv-border)', color: 'var(--mv-ink)' }}
        >
          <Share2 className="w-3.5 h-3.5" />
          Share
        </button>
      </div>

      {/* Hero Photo */}
      <div
        className="w-full h-[260px] sm:h-[380px] md:h-[440px] rounded-2xl overflow-hidden mb-10 border"
        style={{
          background: activity.coverUrl ? 'var(--mv-bg-2)' : gradient,
          borderColor: 'var(--mv-border)',
        }}
      >
        {activity.coverUrl && (
          <img
            src={activity.coverUrl}
            alt={activity.title}
            className="w-full h-full object-cover"
          />
        )}
      </div>

      {/* Two-Column Content + Sticky Booking Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-7 space-y-8">
          <div>
            <p className="mv-eyebrow mb-2">
              {activity.category.name} · {formatActivityDate(activity.startAt)} ·{' '}
              {formatActivityTime(activity.startAt)}
            </p>
            <h1 className="font-serif-display text-4xl sm:text-5xl md:text-6xl font-medium leading-[0.98] mb-4">
              {activity.title}
            </h1>
            {activity.status === 'CANCELLED' && (
              <div
                className="p-4 border rounded-xl text-sm mb-4"
                style={{ borderColor: 'var(--mv-danger)', color: 'var(--mv-danger)' }}
              >
                This activity was cancelled
                {activity.cancelReason ? `: ${activity.cancelReason}` : '.'}
              </div>
            )}
          </div>

          {/* Host Card */}
          <Link
            to={`/users/${activity.host.username}`}
            className="py-5 border-y flex items-center justify-between gap-4 group hover:opacity-85 transition-opacity"
            style={{ borderColor: 'var(--mv-border)' }}
          >
            <div className="flex items-center gap-4">
              <div
                className="w-12 h-12 rounded-full overflow-hidden flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--mv-rose)' }}
              >
                {activity.host.avatarUrl ? (
                  <img
                    src={activity.host.avatarUrl}
                    alt={activity.host.displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-semibold">{activity.host.displayName[0]}</span>
                )}
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider" style={{ color: 'var(--mv-body)' }}>
                  Your host
                </p>
                <p className="font-serif-display text-xl font-semibold group-hover:underline">
                  {activity.host.displayName}
                </p>
                <p className="text-xs" style={{ color: 'var(--mv-body)' }}>
                  @{activity.host.username} · {activity.host.hostedCount ?? 0} completed activities
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 shrink-0" style={{ color: 'var(--mv-body)' }} />
          </Link>

          {/* Description */}
          <div>
            <h2 className="font-serif-display text-2xl font-medium mb-3">About this plan</h2>
            <p className="text-base leading-relaxed whitespace-pre-line" style={{ color: 'var(--mv-body)' }}>
              {activity.description}
            </p>
            {activity.requirements && (
              <div className="mt-5 p-4 border" style={{ borderColor: 'var(--mv-border)', backgroundColor: 'var(--mv-card)' }}>
                <p className="text-xs font-bold uppercase tracking-wider mb-1">Good to know</p>
                <p className="text-sm" style={{ color: 'var(--mv-body)' }}>
                  {activity.requirements}
                </p>
              </div>
            )}
          </div>

          {/* Exact Meeting Point (Host or Accepted Only) */}
          {canSeePrivate && privateLoc && (
            <div
              className="p-6 border rounded-xl"
              style={{
                borderColor: 'var(--mv-olive)',
                backgroundColor: 'var(--mv-bg-2)',
              }}
            >
              <div className="flex items-center gap-2 mb-2" style={{ color: 'var(--mv-olive)' }}>
                <ShieldCheck className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-widest">
                  Exact Meeting Point Unlocked
                </span>
              </div>
              <p className="font-serif-display text-2xl font-medium mb-1">
                {privateLoc.address || activity.areaLabel}
              </p>
              {privateLoc.instructions && (
                <p className="text-sm mb-4" style={{ color: 'var(--mv-body)' }}>
                  {privateLoc.instructions}
                </p>
              )}
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${privateLoc.lat},${privateLoc.lng}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold underline"
                style={{ color: 'var(--mv-ink)' }}
              >
                Open in Google Maps <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {/* Who's coming */}
          <div className="pt-4 border-t" style={{ borderColor: 'var(--mv-border)' }}>
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="font-serif-display text-2xl font-medium">Who’s coming</h2>
              <span className="text-xs" style={{ color: 'var(--mv-body)' }}>
                {filledTotal} of {totalCapacity} spots taken
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {activity.participants.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs"
                  style={{ borderColor: 'var(--mv-border)', backgroundColor: 'var(--mv-card)' }}
                >
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold overflow-hidden"
                    style={{ backgroundColor: 'var(--mv-rose)' }}
                  >
                    {p.avatarUrl ? (
                      <img src={p.avatarUrl} alt={p.displayName} className="w-full h-full object-cover" />
                    ) : (
                      p.displayName[0]
                    )}
                  </span>
                  <span>{p.displayName}</span>
                </div>
              ))}
              {activity.participants.length === 0 && (
                <p className="text-sm" style={{ color: 'var(--mv-body)' }}>
                  Be one of the first to join {activity.host.displayName.replace(/\.$/, '')}.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Right Booking Card */}
        <aside
          className="lg:col-span-5 lg:sticky lg:top-28 p-6 md:p-8 border rounded-2xl"
          style={{
            backgroundColor: 'var(--mv-card)',
            borderColor: 'var(--mv-border)',
            boxShadow: 'var(--mv-shadow-card)',
          }}
        >
          <p className="mv-eyebrow mb-1">
            {activity.viewer.isHost
              ? 'YOU ARE HOSTING'
              : activity.viewer.isAccepted
                ? 'YOU ARE GOING'
                : "YOU'RE INVITED"}
          </p>
          <h2 className="font-serif-display text-3xl font-medium mb-6">
            {activity.spotsLeft === 0
              ? 'Activity is full'
              : activity.spotsLeft === 1
                ? '1 spot left'
                : `${activity.spotsLeft} spots left`}
          </h2>

          <div className="divide-y border-y text-sm mb-6" style={{ borderColor: 'var(--mv-border)' }}>
            <div className="py-3.5 flex items-start gap-3">
              <Calendar className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--mv-terra)' }} />
              <div>
                <p className="font-semibold">{formatActivityDate(activity.startAt)}</p>
                <p className="text-xs" style={{ color: 'var(--mv-body)' }}>
                  {formatActivityTime(activity.startAt)} – {formatActivityTime(activity.endAt)}
                </p>
              </div>
            </div>

            <div className="py-3.5 flex items-start gap-3">
              <MapPin className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--mv-terra)' }} />
              <div>
                <p className="font-semibold">{activity.areaLabel}</p>
                <p className="text-xs" style={{ color: 'var(--mv-body)' }}>
                  {canSeePrivate
                    ? 'Exact meeting point unlocked above'
                    : 'Exact meeting point shared after acceptance'}
                </p>
              </div>
            </div>

            <div className="py-3.5 flex items-start gap-3">
              <Users className="w-4 h-4 mt-0.5 shrink-0" style={{ color: 'var(--mv-terra)' }} />
              <div>
                <p className="font-semibold">Small group · Up to {totalCapacity} people</p>
                {activity.preferredGender !== 'EVERYONE' && (
                  <p className="text-xs" style={{ color: 'var(--mv-body)' }}>
                    Host hopes to meet: {activity.preferredGender.toLowerCase()}
                  </p>
                )}
              </div>
            </div>
          </div>

          {!canSeePrivate && (
            <div
              className="p-3.5 mb-6 flex items-start gap-2.5 text-xs"
              style={{ backgroundColor: 'var(--mv-bg-2)', color: 'var(--mv-body)' }}
            >
              <Lock className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                The exact meeting point stays private until {activity.host.displayName} accepts
                your request.
              </span>
            </div>
          )}

          {/* State-aware CTA */}
          {activity.viewer.isHost ? (
            <button
              type="button"
              onClick={() => navigate(`/activities/${activity.id}/manage`)}
              className="w-full py-3.5 rounded-full text-sm font-semibold cursor-pointer transition-opacity hover:opacity-90"
              style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
            >
              Manage activity & requests
            </button>
          ) : activity.viewer.participationStatus === 'PENDING' ? (
            <div className="space-y-2.5">
              <button
                type="button"
                disabled
                className="w-full py-3.5 rounded-full text-sm font-semibold opacity-60 cursor-not-allowed"
                style={{ backgroundColor: 'var(--mv-bg-2)', color: 'var(--mv-ink)' }}
              >
                Request pending
              </button>
              <button
                type="button"
                disabled={withdrawMutation.isPending}
                onClick={() => withdrawMutation.mutate(activity.viewer.participationId!)}
                className="w-full py-2.5 rounded-full border text-xs font-semibold cursor-pointer"
                style={{ borderColor: 'var(--mv-border)', color: 'var(--mv-body)' }}
              >
                Withdraw request
              </button>
            </div>
          ) : activity.viewer.isAccepted ? (
            <button
              type="button"
              disabled={leaveMutation.isPending}
              onClick={() => {
                if (window.confirm('Leave this activity? Your spot will be reopened.')) {
                  leaveMutation.mutate(activity.viewer.participationId!);
                }
              }}
              className="w-full py-3 rounded-full border text-xs font-semibold cursor-pointer"
              style={{ borderColor: 'var(--mv-border)', color: 'var(--mv-danger)' }}
            >
              Leave activity
            </button>
          ) : activity.viewer.participationStatus === 'REJECTED' ? (
            <button
              type="button"
              disabled
              className="w-full py-3.5 rounded-full text-sm font-semibold opacity-60 cursor-not-allowed"
              style={{ backgroundColor: 'var(--mv-bg-2)', color: 'var(--mv-body)' }}
            >
              Request not accepted
            </button>
          ) : (
            <button
              type="button"
              disabled={!activity.viewer.canJoin && Boolean(user)}
              onClick={handleRequestClick}
              className="w-full py-3.5 rounded-full text-sm font-semibold cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
            >
              {activity.state === 'FULL'
                ? 'Activity is full'
                : activity.state === 'CANCELLED'
                  ? 'Cancelled'
                  : activity.state === 'CLOSED'
                    ? 'Requests paused'
                    : 'Request to join'}
            </button>
          )}
        </aside>
      </div>

      {/* Request to Join Modal */}
      <Modal
        open={joinModalOpen}
        onClose={() => setJoinModalOpen(false)}
        subtitle="ONE LAST THING"
        title={`Say hello to ${activity.host.displayName.replace(/\.$/, '')}.`}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            joinMutation.mutate();
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--mv-body)' }}>
              Optional note to the host (max 300 chars)
            </label>
            <textarea
              rows={3}
              maxLength={300}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Hi! I'd love to join — I'm nearby and free at this time."
              className="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-transparent"
              style={{ borderColor: 'var(--mv-border)' }}
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs cursor-pointer" style={{ color: 'var(--mv-body)' }}>
            <input
              type="checkbox"
              required
              checked={confirmAdult}
              onChange={(e) => setConfirmAdult(e.target.checked)}
              className="mt-0.5"
            />
            <span>I’m 18 or older and agree to the Kindred community guidelines.</span>
          </label>

          <button
            type="submit"
            disabled={joinMutation.isPending}
            className="w-full py-3.5 rounded-full text-sm font-semibold cursor-pointer disabled:opacity-50"
            style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
          >
            {joinMutation.isPending ? 'Sending request…' : 'Send request'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
