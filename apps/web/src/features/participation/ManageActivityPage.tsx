import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Check, Edit3, Pause, Play, Trash2, UserMinus, X } from 'lucide-react';
import { api } from '../../lib/api';
import type { ActivityDetailDto, PrivateLocationDto } from '../../lib/types';
import { useToast } from '../../app/ToastContext';
import { Modal } from '../../components/ui/Modal';

interface JoinRequestItem {
  id: string;
  status: string;
  note: string | null;
  createdAt: string;
  applicant: {
    id: string;
    displayName: string;
    username: string;
    avatarUrl: string | null;
    bio: string | null;
    completedCount: number;
  };
}

interface ParticipantItem {
  participationId: string;
  userId: string;
  displayName: string;
  username: string;
  avatarUrl: string | null;
  joinedAt: string;
}

export function ManageActivityPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  const { data: activity, isLoading } = useQuery({
    queryKey: ['activity', id, 'manage'],
    queryFn: () =>
      api.get<ActivityDetailDto & { privateLocation: PrivateLocationDto }>(`/activities/${id}/manage`),
    enabled: Boolean(id),
  });

  const { data: requestsData } = useQuery({
    queryKey: ['activity', id, 'join-requests'],
    queryFn: () => api.get<{ items: JoinRequestItem[] }>(`/activities/${id}/join-requests`),
    enabled: Boolean(id),
  });

  const { data: participantsData } = useQuery({
    queryKey: ['activity', id, 'participants'],
    queryFn: () => api.get<{ items: ParticipantItem[] }>(`/activities/${id}/participants`),
    enabled: Boolean(id),
  });

  const refreshAll = async () => {
    await queryClient.invalidateQueries({ queryKey: ['activity', id] });
    await queryClient.invalidateQueries({ queryKey: ['me', 'activities'] });
  };

  const acceptMutation = useMutation({
    mutationFn: (participationId: string) => api.post(`/participations/${participationId}/accept`),
    onSuccess: async () => {
      showToast('Participant accepted! Meeting point unlocked for them.');
      await refreshAll();
    },
    onError: (err) => showToast(err instanceof Error ? err.message : 'Unable to accept', 'error'),
  });

  const rejectMutation = useMutation({
    mutationFn: (participationId: string) => api.post(`/participations/${participationId}/reject`),
    onSuccess: async () => {
      showToast('Request declined.');
      await refreshAll();
    },
    onError: (err) => showToast(err instanceof Error ? err.message : 'Unable to decline', 'error'),
  });

  const removeMutation = useMutation({
    mutationFn: (participationId: string) => api.post(`/participations/${participationId}/remove`, {}),
    onSuccess: async () => {
      showToast('Participant removed.');
      await refreshAll();
    },
    onError: (err) => showToast(err instanceof Error ? err.message : 'Unable to remove', 'error'),
  });

  const togglePauseMutation = useMutation({
    mutationFn: (paused: boolean) => api.patch(`/activities/${id}`, { joinPaused: paused }),
    onSuccess: async (_, paused) => {
      showToast(paused ? 'New join requests paused.' : 'Join requests reopened.');
      await refreshAll();
    },
  });

  const cancelMutation = useMutation({
    mutationFn: () => api.post(`/activities/${id}/cancel`, { reason: cancelReason.trim() || undefined }),
    onSuccess: async () => {
      setCancelOpen(false);
      showToast('Activity cancelled. Pending and accepted people have been notified.');
      await refreshAll();
      navigate('/my-activities');
    },
  });

  if (isLoading || !activity) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="h-64 animate-pulse" style={{ backgroundColor: 'var(--mv-bg-2)' }} />
      </div>
    );
  }

  const pendingRequests = (requestsData?.items ?? []).filter((r) => r.status === 'PENDING');
  const participants = participantsData?.items ?? [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-24 md:pb-16">
      <Link
        to={`/activities/${id}`}
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest mb-6"
        style={{ color: 'var(--mv-body)' }}
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to activity
      </Link>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-6 border-b" style={{ borderColor: 'var(--mv-border)' }}>
        <div>
          <p className="mv-eyebrow mb-1">YOUR HOSTING CORNER · {activity.state}</p>
          <h1 className="font-serif-display text-4xl font-medium">{activity.title}</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--mv-body)' }}>
            {activity.acceptedCount} of {activity.spotsNeeded} spots filled · {activity.areaLabel}
          </p>
        </div>

        {activity.status === 'PUBLISHED' && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => togglePauseMutation.mutate(!activity.joinPaused)}
              className="px-4 py-2 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              style={{ borderColor: 'var(--mv-border)' }}
            >
              {activity.joinPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              {activity.joinPaused ? 'Resume requests' : 'Pause requests'}
            </button>
            <Link
              to={`/activities/${id}/edit`}
              className="px-4 py-2 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5"
              style={{ borderColor: 'var(--mv-border)' }}
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit
            </Link>
            <button
              type="button"
              onClick={() => setCancelOpen(true)}
              className="px-4 py-2 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              style={{ borderColor: 'var(--mv-danger)', color: 'var(--mv-danger)' }}
            >
              <Trash2 className="w-3.5 h-3.5" /> Cancel activity
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pending Requests */}
        <section
          className="p-6 border rounded-2xl"
          style={{
            backgroundColor: 'var(--mv-card)',
            borderColor: 'var(--mv-border)',
            boxShadow: 'var(--mv-shadow-card)',
          }}
        >
          <h2 className="font-serif-display text-2xl font-medium mb-4">
            Pending requests ({pendingRequests.length})
          </h2>
          {pendingRequests.length === 0 ? (
            <p className="text-sm py-6" style={{ color: 'var(--mv-body)' }}>
              No pending requests right now.
            </p>
          ) : (
            <div className="space-y-4">
              {pendingRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 border rounded-xl space-y-3"
                  style={{ borderColor: 'var(--mv-border)', backgroundColor: 'var(--mv-bg)' }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-sm">{req.applicant.displayName}</p>
                      <p className="text-xs" style={{ color: 'var(--mv-body)' }}>
                        @{req.applicant.username} · {req.applicant.completedCount} completed
                      </p>
                    </div>
                  </div>
                  {req.applicant.bio && (
                    <p className="text-xs" style={{ color: 'var(--mv-body)' }}>
                      {req.applicant.bio}
                    </p>
                  )}
                  {req.note && (
                    <p
                      className="text-xs italic p-2.5 rounded-lg"
                      style={{ backgroundColor: 'var(--mv-bg-2)' }}
                    >
                      “{req.note}”
                    </p>
                  )}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={acceptMutation.isPending}
                      onClick={() => acceptMutation.mutate(req.id)}
                      className="flex-1 py-2 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
                    >
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      type="button"
                      disabled={rejectMutation.isPending}
                      onClick={() => rejectMutation.mutate(req.id)}
                      className="flex-1 py-2 rounded-full border text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      style={{ borderColor: 'var(--mv-border)' }}
                    >
                      <X className="w-3.5 h-3.5" /> Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Approved Participants */}
        <section
          className="p-6 border rounded-2xl"
          style={{
            backgroundColor: 'var(--mv-card)',
            borderColor: 'var(--mv-border)',
            boxShadow: 'var(--mv-shadow-card)',
          }}
        >
          <h2 className="font-serif-display text-2xl font-medium mb-4">
            Approved participants ({participants.length})
          </h2>
          {participants.length === 0 ? (
            <p className="text-sm py-6" style={{ color: 'var(--mv-body)' }}>
              No participants accepted yet.
            </p>
          ) : (
            <div className="space-y-3">
              {participants.map((p) => (
                <div
                  key={p.participationId}
                  className="p-3.5 border rounded-xl flex items-center justify-between gap-3"
                  style={{ borderColor: 'var(--mv-border)' }}
                >
                  <div>
                    <p className="font-semibold text-sm">{p.displayName}</p>
                    <p className="text-xs" style={{ color: 'var(--mv-body)' }}>
                      @{p.username}
                    </p>
                  </div>
                  {activity.status === 'PUBLISHED' && (
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Remove ${p.displayName} from this activity?`)) {
                          removeMutation.mutate(p.participationId);
                        }
                      }}
                      className="px-3 py-1.5 rounded-full border text-xs inline-flex items-center gap-1 cursor-pointer"
                      style={{ borderColor: 'var(--mv-border)', color: 'var(--mv-danger)' }}
                    >
                      <UserMinus className="w-3.5 h-3.5" /> Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Cancel Modal */}
      <Modal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        subtitle="IRREVERSIBLE"
        title="Cancel this activity?"
      >
        <p className="text-sm mb-4" style={{ color: 'var(--mv-body)' }}>
          Cancelling notifies all pending and accepted participants and immediately revokes access
          to the exact meeting point.
        </p>
        <textarea
          rows={3}
          value={cancelReason}
          onChange={(e) => setCancelReason(e.target.value)}
          placeholder="Optional reason for participants..."
          className="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-transparent mb-4"
          style={{ borderColor: 'var(--mv-border)' }}
        />
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setCancelOpen(false)}
            className="flex-1 py-2.5 rounded-full border text-xs font-semibold cursor-pointer"
            style={{ borderColor: 'var(--mv-border)' }}
          >
            Keep activity
          </button>
          <button
            type="button"
            disabled={cancelMutation.isPending}
            onClick={() => cancelMutation.mutate()}
            className="flex-1 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--mv-danger)', color: '#FFFFFF' }}
          >
            {cancelMutation.isPending ? 'Cancelling…' : 'Confirm cancel'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
