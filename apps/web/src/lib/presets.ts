export interface AreaPreset {
  label: string;
  lat: number;
  lng: number;
}

export const AREA_PRESETS: AreaPreset[] = [
  { label: 'East London', lat: 51.5412, lng: -0.0589 },
  { label: 'Clerkenwell & Shoreditch', lat: 51.5245, lng: -0.0912 },
  { label: 'Primrose Hill & Camden', lat: 51.5396, lng: -0.1604 },
  { label: 'Stoke Newington & Dalston', lat: 51.5545, lng: -0.0748 },
  { label: 'Victoria Park', lat: 51.5364, lng: -0.0391 },
];

export const CATEGORY_GRADIENTS: Record<string, string> = {
  outdoors: 'linear-gradient(135deg, #526B43 0%, #304332 100%)',
  'food-drink': 'linear-gradient(135deg, #71865B 0%, #304332 100%)',
  'coffee-chats': 'linear-gradient(135deg, #A8B995 0%, #526B43 100%)',
  creative: 'linear-gradient(135deg, #92976B 0%, #304735 100%)',
  sport: 'linear-gradient(135deg, #71865B 0%, #263B2D 100%)',
  'music-culture': 'linear-gradient(135deg, #526B43 0%, #1D3025 100%)',
  'study-work': 'linear-gradient(135deg, #727D68 0%, #304332 100%)',
  gaming: 'linear-gradient(135deg, #405541 0%, #71865B 100%)',
};

export function formatActivityDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function formatActivityTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatShortMonthDay(iso: string) {
  const d = new Date(iso);
  const day = String(d.getDate()).padStart(2, '0');
  const month = d.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase();
  return { day, month };
}
