import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { api } from '../../lib/api';
import type { NotificationDto } from '../../lib/types';
import { Modal } from '../../components/ui/Modal';
import { useAuth } from '../../app/AuthContext';

interface NotificationsModalProps {
  open: boolean;
  onClose: () => void;
}

export function NotificationsModal({ open, onClose }: NotificationsModalProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { refreshMe } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.get<{ items: NotificationDto[]; unreadCount: number }>('/notifications'),
    enabled: open,
  });

  const markRead = useMutation({
    mutationFn: (payload: { notificationId?: string; all?: boolean }) =>
      api.post('/notifications/read', payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['notifications'] });
      await refreshMe();
    },
  });

  const items = data?.items ?? [];

  return (
    <Modal open={open} onClose={onClose} subtitle="UPDATES" title="Your village, lately.">
      {items.length > 0 && (data?.unreadCount ?? 0) > 0 && (
        <div className="flex justify-end mb-3">
          <button
            type="button"
            onClick={() => markRead.mutate({ all: true })}
            className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
            style={{ color: 'var(--mv-terra)' }}
          >
            <CheckCheck className="w-4 h-4" />
            Mark all as read
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3 py-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-16 rounded-xl animate-pulse"
              style={{ backgroundColor: 'var(--mv-bg-2)' }}
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-10">
          <div
            className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center"
            style={{ backgroundColor: 'var(--mv-bg-2)', color: 'var(--mv-terra)' }}
          >
            <Bell className="w-5 h-5" />
          </div>
          <p className="font-serif-display text-xl mb-1">You’re up to date.</p>
          <p className="text-xs" style={{ color: 'var(--mv-body)' }}>
            Join requests, approvals, and activity updates will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5 max-h-[60vh] overflow-y-auto pr-1">
          {items.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                if (!n.readAt) markRead.mutate({ notificationId: n.id });
                if (n.activityId) {
                  onClose();
                  navigate(`/activities/${n.activityId}`);
                }
              }}
              className="w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer"
              style={{
                borderColor: 'var(--mv-border)',
                backgroundColor: n.readAt ? 'transparent' : 'var(--mv-bg-2)',
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold" style={{ color: 'var(--mv-ink)' }}>
                  {n.title}
                </p>
                {!n.readAt && (
                  <span
                    className="w-2 h-2 rounded-full mt-1.5 shrink-0"
                    style={{ backgroundColor: 'var(--mv-terra)' }}
                  />
                )}
              </div>
              <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--mv-body)' }}>
                {n.body}
              </p>
              <p className="text-[10px] mt-1.5 opacity-70" style={{ color: 'var(--mv-body)' }}>
                {new Date(n.createdAt).toLocaleString()}
              </p>
            </button>
          ))}
        </div>
      )}
    </Modal>
  );
}
