import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, Check, LocateFixed, Lock } from 'lucide-react';
import { api } from '../../lib/api';
import type { ActivityDetailDto, CategoryDto, PrivateLocationDto } from '../../lib/types';
import { AREA_PRESETS } from '../../lib/presets';
import { useAuth } from '../../app/AuthContext';
import { useToast } from '../../app/ToastContext';

export function CreateActivityPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, openAuthModal } = useAuth();
  const { showToast } = useToast();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [coverUrl, setCoverUrl] = useState('');

  const defaultStart = new Date(Date.now() + 24 * 60 * 60 * 1000);
  defaultStart.setMinutes(0, 0, 0);
  const [dateStr, setDateStr] = useState(defaultStart.toISOString().slice(0, 10));
  const [timeStr, setTimeStr] = useState('18:00');
  const [durationHours, setDurationHours] = useState(2);

  const [areaLabel, setAreaLabel] = useState(AREA_PRESETS[0]!.label);
  const [exactLat, setExactLat] = useState(AREA_PRESETS[0]!.lat);
  const [exactLng, setExactLng] = useState(AREA_PRESETS[0]!.lng);
  const [exactAddress, setExactAddress] = useState('');
  const [instructions, setInstructions] = useState('');

  const [existingCount, setExistingCount] = useState(1);
  const [spotsNeeded, setSpotsNeeded] = useState(4);
  const [requirements, setRequirements] = useState('');
  const [preferredGender, setPreferredGender] = useState<'EVERYONE' | 'WOMEN' | 'MEN'>('EVERYONE');
  const [allowLateJoin, setAllowLateJoin] = useState(false);

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get<{ items: CategoryDto[] }>('/categories'),
  });

  const { data: existingDetail } = useQuery({
    queryKey: ['activity', id, 'manage'],
    queryFn: () =>
      api.get<ActivityDetailDto & { privateLocation: PrivateLocationDto }>(`/activities/${id}/manage`),
    enabled: isEdit,
  });

  useEffect(() => {
    if (!categoryId && categoriesData?.items?.[0]) {
      setCategoryId(categoriesData.items[0].id);
    }
  }, [categoriesData, categoryId]);

  useEffect(() => {
    if (existingDetail) {
      setTitle(existingDetail.title);
      setCategoryId(existingDetail.category.id);
      setDescription(existingDetail.description);
      setCoverUrl(existingDetail.coverUrl ?? '');
      const s = new Date(existingDetail.startAt);
      const e = new Date(existingDetail.endAt);
      setDateStr(s.toISOString().slice(0, 10));
      setTimeStr(s.toISOString().slice(11, 16));
      setDurationHours(Math.max(1, Math.round((e.getTime() - s.getTime()) / (60 * 60 * 1000))));
      setAreaLabel(existingDetail.areaLabel);
      setExactLat(existingDetail.privateLocation.lat);
      setExactLng(existingDetail.privateLocation.lng);
      setExactAddress(existingDetail.privateLocation.address ?? '');
      setInstructions(existingDetail.privateLocation.instructions ?? '');
      setExistingCount(existingDetail.existingCount);
      setSpotsNeeded(existingDetail.spotsNeeded);
      setRequirements(existingDetail.requirements ?? '');
      setPreferredGender(existingDetail.preferredGender);
      setAllowLateJoin(existingDetail.allowLateJoin);
    }
  }, [existingDetail]);

  const submitMutation = useMutation({
    mutationFn: async () => {
      const startDate = new Date(`${dateStr}T${timeStr}:00`);
      const endDate = new Date(startDate.getTime() + durationHours * 60 * 60 * 1000);
      const payload = {
        title: title.trim(),
        categoryId,
        description: description.trim(),
        coverUrl: coverUrl.trim() || null,
        startAt: startDate.toISOString(),
        endAt: endDate.toISOString(),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
        areaLabel: areaLabel.trim(),
        exactLat: Number(exactLat),
        exactLng: Number(exactLng),
        exactAddress: exactAddress.trim() || null,
        instructions: instructions.trim() || null,
        existingCount: Number(existingCount),
        spotsNeeded: Number(spotsNeeded),
        requirements: requirements.trim() || null,
        preferredGender,
        allowLateJoin,
      };
      if (isEdit && id) {
        return api.patch<ActivityDetailDto>(`/activities/${id}`, payload);
      }
      return api.post<ActivityDetailDto>('/activities', payload);
    },
    onSuccess: async (res) => {
      await queryClient.invalidateQueries({ queryKey: ['activities'] });
      if (isEdit) {
        showToast('Activity updated.');
        navigate(`/activities/${res.id}/manage`);
      } else {
        setCreatedId(res.id);
      }
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : 'Unable to save activity');
    },
  });

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <p className="mv-eyebrow mb-2">HOST AN ACTIVITY</p>
        <h1 className="font-serif-display text-4xl mb-4">Sign in to start a plan.</h1>
        <p className="text-sm mb-6" style={{ color: 'var(--mv-body)' }}>
          Verified members can create activities and review join requests.
        </p>
        <button
          type="button"
          onClick={() => openAuthModal('login')}
          className="px-7 py-3 rounded-full text-sm font-semibold cursor-pointer"
          style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
        >
          Sign in or register
        </button>
      </div>
    );
  }

  if (createdId) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <div
          className="w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center"
          style={{ backgroundColor: 'var(--mv-olive)', color: 'var(--mv-cta-fg)' }}
        >
          <Check className="w-7 h-7" />
        </div>
        <p className="mv-eyebrow mb-2">PUBLISHED</p>
        <h1 className="font-serif-display text-5xl font-medium mb-4">It’s out there.</h1>
        <p className="text-sm mb-8" style={{ color: 'var(--mv-body)' }}>
          Your activity is now live in discovery. Your exact meeting point stays hidden until you
          accept someone’s request.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to={`/activities/${createdId}/manage`}
            className="px-6 py-3 rounded-full text-sm font-semibold"
            style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
          >
            Manage activity
          </Link>
          <Link
            to="/discover"
            className="px-6 py-3 rounded-full border text-sm font-semibold"
            style={{ borderColor: 'var(--mv-border)' }}
          >
            Back to discover
          </Link>
        </div>
      </div>
    );
  }

  const categories = categoriesData?.items ?? [];
  const selectedCategoryName = categories.find((c) => c.id === categoryId)?.name ?? 'Activity';

  return (
    <div className="min-h-[calc(100vh-82px)] grid grid-cols-1 lg:grid-cols-12 pb-24 md:pb-0">
      {/* Left Leafy Green Panel */}
      <aside
        className="lg:col-span-5 p-8 sm:p-12 lg:p-16 flex flex-col justify-between border-r"
        style={{ backgroundColor: 'var(--mv-green-band)', borderColor: 'var(--mv-border)' }}
      >
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.13em] mb-4" style={{ color: 'var(--mv-ink)' }}>
            {isEdit ? 'EDIT ACTIVITY' : 'CREATE AN ACTIVITY'}
          </p>
          <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-6xl font-medium leading-[0.95] mb-6">
            Start with something you’d{' '}
            <em className="italic font-medium" style={{ color: 'var(--mv-terra)' }}>
              love to do.
            </em>
          </h1>
          <p className="text-sm leading-relaxed max-w-sm" style={{ color: 'var(--mv-ink)' }}>
            You don’t need a perfect plan. Just enough to help the right people say, “I’m in.”
          </p>
        </div>

        <div className="mt-10">
          <div className="h-1 w-full rounded-full overflow-hidden mb-3" style={{ backgroundColor: 'var(--mv-border)' }}>
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${(step / 3) * 100}%`,
                backgroundColor: 'var(--mv-terra)',
              }}
            />
          </div>
          <p className="text-xs font-semibold" style={{ color: 'var(--mv-body)' }}>
            Step {step} of 3
          </p>
        </div>
      </aside>

      {/* Right Form */}
      <main className="lg:col-span-7 p-6 sm:p-12 lg:p-16 max-w-2xl">
        {error && (
          <div
            className="mb-6 px-4 py-3 rounded-xl border text-sm"
            style={{ borderColor: 'var(--mv-danger)', color: 'var(--mv-danger)' }}
          >
            {error}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6">
            <div>
              <p className="mv-eyebrow mb-1">01 · THE IDEA</p>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-medium">
                What are we doing?
              </h2>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--mv-body)' }}>
                Activity title (5–80 characters)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Sunday picnic in the park"
                className="w-full py-2.5 border-b bg-transparent text-base focus:outline-none"
                style={{ borderColor: 'var(--mv-border)' }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--mv-body)' }}>
                Category
              </label>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const active = cat.id === categoryId;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryId(cat.id)}
                      className="px-4 py-2 rounded-full text-xs font-semibold border cursor-pointer transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--mv-ink)' : 'transparent',
                        color: active ? 'var(--mv-bg)' : 'var(--mv-ink)',
                        borderColor: active ? 'var(--mv-ink)' : 'var(--mv-border)',
                      }}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--mv-body)' }}>
                Tell people about it (min 10 characters)
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="A laid-back picnic with good snacks, a blanket, and no agenda."
                className="w-full py-2.5 border-b bg-transparent text-sm focus:outline-none"
                style={{ borderColor: 'var(--mv-border)' }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--mv-body)' }}>
                Cover photo URL (optional)
              </label>
              <input
                type="url"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full py-2.5 border-b bg-transparent text-sm focus:outline-none"
                style={{ borderColor: 'var(--mv-border)' }}
              />
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="button"
                onClick={() => {
                  if (title.trim().length < 5 || description.trim().length < 10) {
                    setError('Please enter a title (5+ chars) and description (10+ chars).');
                    return;
                  }
                  setError(null);
                  setStep(2);
                }}
                className="px-7 py-3.5 rounded-full text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div>
              <p className="mv-eyebrow mb-1">02 · THE DETAILS</p>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-medium">
                When & where?
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--mv-body)' }}>
                  Date
                </label>
                <input
                  type="date"
                  value={dateStr}
                  onChange={(e) => setDateStr(e.target.value)}
                  className="w-full py-2 border-b bg-transparent text-sm focus:outline-none"
                  style={{ borderColor: 'var(--mv-border)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--mv-body)' }}>
                  Start time
                </label>
                <input
                  type="time"
                  value={timeStr}
                  onChange={(e) => setTimeStr(e.target.value)}
                  className="w-full py-2 border-b bg-transparent text-sm focus:outline-none"
                  style={{ borderColor: 'var(--mv-border)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--mv-body)' }}>
                  Duration (hours)
                </label>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={durationHours}
                  onChange={(e) => setDurationHours(Number(e.target.value))}
                  className="w-full py-2 border-b bg-transparent text-sm focus:outline-none"
                  style={{ borderColor: 'var(--mv-border)' }}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--mv-body)' }}>
                Public area (shown to everyone in discovery)
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {AREA_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      setAreaLabel(p.label);
                      setExactLat(p.lat);
                      setExactLng(p.lng);
                    }}
                    className="px-3 py-1 rounded-full border text-[11px] cursor-pointer"
                    style={{
                      borderColor: areaLabel === p.label ? 'var(--mv-terra)' : 'var(--mv-border)',
                      color: areaLabel === p.label ? 'var(--mv-terra)' : 'var(--mv-body)',
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={areaLabel}
                onChange={(e) => setAreaLabel(e.target.value)}
                placeholder="London Fields, Hackney"
                className="w-full py-2 border-b bg-transparent text-sm focus:outline-none"
                style={{ borderColor: 'var(--mv-border)' }}
              />
            </div>

            <div className="p-4 border space-y-3" style={{ borderColor: 'var(--mv-border)', backgroundColor: 'var(--mv-bg-2)' }}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--mv-olive)' }}>
                  <Lock className="w-3.5 h-3.5" />
                  Private — Only accepted participants see this
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.geolocation?.getCurrentPosition(
                      (pos) => {
                        setExactLat(Number(pos.coords.latitude.toFixed(5)));
                        setExactLng(Number(pos.coords.longitude.toFixed(5)));
                        showToast('Updated exact coordinates from your device.');
                      },
                      () => showToast('Unable to read device location', 'error')
                    );
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold underline cursor-pointer"
                  style={{ color: 'var(--mv-terra)' }}
                >
                  <LocateFixed className="w-3 h-3" /> Use my location
                </button>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--mv-body)' }}>
                  Exact meeting point / address
                </label>
                <input
                  type="text"
                  value={exactAddress}
                  onChange={(e) => setExactAddress(e.target.value)}
                  placeholder="Unit 4, Martello Street Kiln Studio"
                  className="w-full py-2 border-b bg-transparent text-sm focus:outline-none"
                  style={{ borderColor: 'var(--mv-border)' }}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold mb-1" style={{ color: 'var(--mv-body)' }}>
                    Exact latitude
                  </label>
                  <input
                    type="number"
                    step="0.00001"
                    value={exactLat}
                    onChange={(e) => setExactLat(Number(e.target.value))}
                    className="w-full py-1.5 border-b bg-transparent text-xs focus:outline-none"
                    style={{ borderColor: 'var(--mv-border)' }}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1" style={{ color: 'var(--mv-body)' }}>
                    Exact longitude
                  </label>
                  <input
                    type="number"
                    step="0.00001"
                    value={exactLng}
                    onChange={(e) => setExactLng(Number(e.target.value))}
                    className="w-full py-1.5 border-b bg-transparent text-xs focus:outline-none"
                    style={{ borderColor: 'var(--mv-border)' }}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--mv-body)' }}>
                  Arrival instructions (optional)
                </label>
                <input
                  type="text"
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Meet by the courtyard gate; I'll wear a green jacket."
                  className="w-full py-2 border-b bg-transparent text-sm focus:outline-none"
                  style={{ borderColor: 'var(--mv-border)' }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--mv-body)' }}>
                  Already going (incl. you)
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={existingCount}
                  onChange={(e) => setExistingCount(Number(e.target.value))}
                  className="w-full py-2 border-b bg-transparent text-sm focus:outline-none"
                  style={{ borderColor: 'var(--mv-border)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--mv-body)' }}>
                  Additional spots needed
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={spotsNeeded}
                  onChange={(e) => setSpotsNeeded(Number(e.target.value))}
                  className="w-full py-2 border-b bg-transparent text-sm focus:outline-none"
                  style={{ borderColor: 'var(--mv-border)' }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold cursor-pointer"
                style={{ color: 'var(--mv-body)' }}
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button
                type="button"
                onClick={() => {
                  if (areaLabel.trim().length < 3) {
                    setError('Please enter a public area label (3+ chars).');
                    return;
                  }
                  setError(null);
                  setStep(3);
                }}
                className="px-7 py-3.5 rounded-full text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div>
              <p className="mv-eyebrow mb-1">03 · THE VIBE</p>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-medium">
                Preferences & review
              </h2>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--mv-body)' }}>
                Anything people should know? (optional)
              </label>
              <textarea
                rows={3}
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="Bring comfortable shoes or a bottle of water."
                className="w-full py-2 border-b bg-transparent text-sm focus:outline-none"
                style={{ borderColor: 'var(--mv-border)' }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--mv-body)' }}>
                Group preference (advisory)
              </label>
              <div className="flex flex-wrap gap-2">
                {(['EVERYONE', 'WOMEN', 'MEN'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setPreferredGender(g)}
                    className="px-4 py-2 rounded-full text-xs font-semibold border cursor-pointer"
                    style={{
                      backgroundColor: preferredGender === g ? 'var(--mv-ink)' : 'transparent',
                      color: preferredGender === g ? 'var(--mv-bg)' : 'var(--mv-ink)',
                      borderColor: 'var(--mv-border)',
                    }}
                  >
                    {g === 'EVERYONE' ? 'Everyone welcome' : g === 'WOMEN' ? 'Women' : 'Men'}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs cursor-pointer" style={{ color: 'var(--mv-body)' }}>
              <input
                type="checkbox"
                checked={allowLateJoin}
                onChange={(e) => setAllowLateJoin(e.target.checked)}
              />
              <span>Allow join requests after the start time</span>
            </label>

            {/* Live Summary Preview Card */}
            <div className="p-5 border rounded-xl" style={{ backgroundColor: 'var(--mv-bg-2)', borderColor: 'var(--mv-border)' }}>
              <p className="mv-eyebrow mb-1">PREVIEW · {selectedCategoryName.toUpperCase()}</p>
              <h3 className="font-serif-display text-2xl font-semibold mb-1">{title}</h3>
              <p className="text-xs" style={{ color: 'var(--mv-body)' }}>
                {dateStr} at {timeStr} · {areaLabel} · {spotsNeeded} spots needed
              </p>
            </div>

            <div className="flex items-center justify-between pt-4">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold cursor-pointer"
                style={{ color: 'var(--mv-body)' }}
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button
                type="button"
                disabled={submitMutation.isPending}
                onClick={() => submitMutation.mutate()}
                className="px-8 py-3.5 rounded-full text-sm font-semibold cursor-pointer disabled:opacity-50"
                style={{ backgroundColor: 'var(--mv-cta-bg)', color: 'var(--mv-cta-fg)' }}
              >
                {submitMutation.isPending
                  ? 'Saving…'
                  : isEdit
                    ? 'Save changes'
                    : 'Publish activity'}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
