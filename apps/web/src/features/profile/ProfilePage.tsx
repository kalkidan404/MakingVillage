import React, { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { LogOut, MapPin, Moon, Sun } from 'lucide-react';
import { api } from '../../lib/api';
import { AREA_PRESETS } from '../../lib/presets';
import { useAuth } from '../../app/AuthContext';
import { useTheme } from '../../app/ThemeProvider';
import { useToast } from '../../app/ToastContext';
import type { MeDto } from '../../lib/types';

export function ProfilePage() {
  const { user, setUser, logout, openAuthModal } = useAuth();
  const { choice, setTheme } = useTheme();
  const { showToast } = useToast();

  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [interestsText, setInterestsText] = useState('');
  const [radiusKm, setRadiusKm] = useState(10);
  const [homeLabel, setHomeLabel] = useState('East London');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    if (user?.profile) {
      setDisplayName(user.profile.displayName);
      setBio(user.profile.bio ?? '');
      setInterestsText(user.profile.interests.join(', '));
    }
    if (user?.settings) {
      setRadiusKm(user.settings.radiusKm);
      setHomeLabel(user.settings.homeLabel ?? 'East London');
    }
  }, [user]);

  const updateProfileMutation = useMutation({
    mutationFn: () =>
      api.patch<MeDto>('/me/profile', {
        displayName: displayName.trim(),
        bio: bio.trim() || null,
        interests: interestsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 12),
      }),
    onSuccess: (updated) => {
      setUser(updated);
      showToast('Profile saved.');
    },
    onError: (err) => showToast(err instanceof Error ? err.message : 'Unable to save', 'error'),
  });

  const updateSettingsMutation = useMutation({
    mutationFn: (payload: { theme?: 'LIGHT' | 'DARK' | 'SYSTEM'; radiusKm?: number }) =>
      api.patch('/me/settings', payload),
    onSuccess: () => showToast('Preferences updated.'),
  });

  const updateHomeAreaMutation = useMutation({
    mutationFn: (preset: { label: string; lat: number; lng: number }) =>
      api.put('/me/settings/home-area', preset),
    onSuccess: (_, preset) => {
      setHomeLabel(preset.label);
      showToast(`Home area set to ${preset.label}.`);
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: () =>
      api.post('/auth/password/change', { currentPassword, newPassword }),
    onSuccess: () => {
      setCurrentPassword('');
      setNewPassword('');
      showToast('Password updated. Other sessions have been signed out.');
    },
    onError: (err) =>
      showToast(err instanceof Error ? err.message : 'Unable to change password', 'error'),
  });

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <p className="mv-eyebrow mb-2">PROFILE</p>
        <h1 className="font-serif-display text-4xl mb-4">Sign in to view your profile.</h1>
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

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 pb-24 md:pb-16">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
        {/* Left Profile Summary Card (Arched Portrait) */}
        <div className="md:col-span-5 space-y-6">
          <div
            className="w-56 h-72 mx-auto md:mx-0 overflow-hidden mv-profile-arch border flex items-center justify-center"
            style={{ borderColor: 'var(--mv-border)', backgroundColor: 'var(--mv-rose)' }}
          >
            {user.profile?.avatarUrl ? (
              <img
                src={user.profile.avatarUrl}
                alt={user.profile.displayName}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="font-serif-display text-6xl font-medium">
                {user.profile?.displayName?.[0]?.toUpperCase() ?? 'M'}
              </span>
            )}
          </div>

          <div>
            <p className="mv-eyebrow mb-1">@{user.profile?.username}</p>
            <h1 className="font-serif-display text-4xl font-medium mb-2">
              {user.profile?.displayName}
            </h1>
            <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--mv-body)' }}>
              {user.profile?.bio || 'Add a short introduction so hosts know a little about you.'}
            </p>
            {user.profile && user.profile.interests.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {user.profile.interests.map((interest) => (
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

          <button
            type="button"
            onClick={() => logout()}
            className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer"
            style={{ color: 'var(--mv-danger)' }}
          >
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>

        {/* Right Edit Profile & Quick Settings */}
        <div className="md:col-span-7 space-y-8">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateProfileMutation.mutate();
            }}
            className="p-6 md:p-8 border rounded-2xl space-y-5"
            style={{
              backgroundColor: 'var(--mv-card)',
              borderColor: 'var(--mv-border)',
              boxShadow: 'var(--mv-shadow-card)',
            }}
          >
            <h2 className="font-serif-display text-2xl font-medium">Edit profile</h2>
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--mv-body)' }}>
                Display name
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
                style={{ borderColor: 'var(--mv-border)' }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--mv-body)' }}>
                Bio (max 280 characters)
              </label>
              <textarea
                rows={3}
                maxLength={280}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
                style={{ borderColor: 'var(--mv-border)' }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--mv-body)' }}>
                Interests (comma-separated)
              </label>
              <input
                type="text"
                value={interestsText}
                onChange={(e) => setInterestsText(e.target.value)}
                placeholder="Coffee, Hiking, Live music, Pottery"
                className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
                style={{ borderColor: 'var(--mv-border)' }}
              />
            </div>
            <button
              type="submit"
              disabled={updateProfileMutation.isPending}
              className="px-6 py-3 rounded-full text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
            >
              {updateProfileMutation.isPending ? 'Saving…' : 'Save profile'}
            </button>
          </form>

          {/* Quick Settings */}
          <div
            className="p-6 md:p-8 border rounded-2xl space-y-6"
            style={{
              backgroundColor: 'var(--mv-card)',
              borderColor: 'var(--mv-border)',
              boxShadow: 'var(--mv-shadow-card)',
            }}
          >
            <h2 className="font-serif-display text-2xl font-medium">Quick settings</h2>

            <div>
              <p className="text-xs font-semibold mb-2.5" style={{ color: 'var(--mv-body)' }}>
                Appearance
              </p>
              <div className="flex flex-wrap gap-2.5">
                {[
                  { id: 'light' as const, label: 'Green & Cream (Light)', icon: Sun },
                  { id: 'dark' as const, label: 'Forest Green (Dark)', icon: Moon },
                ].map((t) => {
                  const Icon = t.icon;
                  const active = choice === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setTheme(t.id);
                        updateSettingsMutation.mutate({
                          theme: t.id === 'light' ? 'LIGHT' : 'DARK',
                        });
                      }}
                      className="px-4 py-2.5 rounded-full border text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                      style={{
                        backgroundColor: active ? 'var(--mv-ink)' : 'transparent',
                        color: active ? 'var(--mv-bg)' : 'var(--mv-ink)',
                        borderColor: active ? 'var(--mv-ink)' : 'var(--mv-border)',
                      }}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold mb-2" style={{ color: 'var(--mv-body)' }}>
                Neighbourhood · {homeLabel}
              </p>
              <div className="flex flex-wrap gap-2">
                {AREA_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => updateHomeAreaMutation.mutate(preset)}
                    className="px-3.5 py-2 rounded-full border text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    style={{
                      borderColor: homeLabel === preset.label ? 'var(--mv-terra)' : 'var(--mv-border)',
                      color: homeLabel === preset.label ? 'var(--mv-terra)' : 'var(--mv-body)',
                    }}
                  >
                    <MapPin className="w-3 h-3" />
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--mv-body)' }}>
                Default discovery radius: {radiusKm} km
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min={1}
                  max={100}
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(Number(e.target.value))}
                  className="flex-1"
                />
                <button
                  type="button"
                  onClick={() => updateSettingsMutation.mutate({ radiusKm })}
                  className="px-4 py-2 rounded-full border text-xs font-semibold cursor-pointer"
                  style={{ borderColor: 'var(--mv-border)' }}
                >
                  Save
                </button>
              </div>
            </div>
          </div>

          {/* Security / Change Password */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              changePasswordMutation.mutate();
            }}
            className="p-6 md:p-8 border rounded-2xl space-y-4"
            style={{
              backgroundColor: 'var(--mv-card)',
              borderColor: 'var(--mv-border)',
              boxShadow: 'var(--mv-shadow-card)',
            }}
          >
            <h2 className="font-serif-display text-2xl font-medium">Security</h2>
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--mv-body)' }}>
                Current password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
                style={{ borderColor: 'var(--mv-border)' }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--mv-body)' }}>
                New password (10+ characters)
              </label>
              <input
                type="password"
                required
                minLength={10}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border text-sm bg-transparent"
                style={{ borderColor: 'var(--mv-border)' }}
              />
            </div>
            <button
              type="submit"
              disabled={changePasswordMutation.isPending}
              className="px-6 py-2.5 rounded-full border text-xs font-semibold cursor-pointer"
              style={{ borderColor: 'var(--mv-border)' }}
            >
              {changePasswordMutation.isPending ? 'Updating…' : 'Change password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
