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
  outdoors: 'linear-gradient(135deg, #92947A 0%, #38302D 100%)',
  'food-drink': 'linear-gradient(135deg, #B97868 0%, #826B75 100%)',
  'coffee-chats': 'linear-gradient(135deg, #C18E86 0%, #493D38 100%)',
  creative: 'linear-gradient(135deg, #E8D3CE 0%, #826B75 100%)',
  sport: 'linear-gradient(135deg, #92947A 0%, #B97868 100%)',
  'music-culture': 'linear-gradient(135deg, #826B75 0%, #211D1B 100%)',
  'study-work': 'linear-gradient(135deg, #766E68 0%, #302824 100%)',
  gaming: 'linear-gradient(135deg, #3A302C 0%, #A78D9A 100%)',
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
