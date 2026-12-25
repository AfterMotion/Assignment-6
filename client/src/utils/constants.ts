import { GadgetCategory, OperatingSystemType, PowerSourceType } from '../types';

export const GADGET_CATEGORIES: GadgetCategory[] = [
  'Smartphone',
  'Laptop',
  'Camera',
  'Audio',
  'Wearable',
  'Tablet',
  'Gaming',
  'Smart Home',
  'Accessory',
];

export const OPERATING_SYSTEMS: OperatingSystemType[] = [
  'iOS',
  'Android',
  'Windows',
  'macOS',
  'Linux',
  'Firmware',
  'None',
];

export const POWER_SOURCES: PowerSourceType[] = [
  'Battery',
  'Plug-in',
  'USB-Powered',
  'Hybrid',
];

export const CONNECTIVITY_OPTIONS: string[] = [
  'Wi-Fi',
  'Bluetooth',
  'USB-C',
  '5G',
  'NFC',
  'HDMI',
  'Thunderbolt',
];

export const CATEGORY_FALLBACK_IMAGE: Record<GadgetCategory, string> = {
  Smartphone: '/gadgets/smartphone.svg',
  Laptop: '/gadgets/laptop.svg',
  Camera: '/gadgets/camera.svg',
  Audio: '/gadgets/audio.svg',
  Wearable: '/gadgets/wearable.svg',
  Tablet: '/gadgets/tablet.svg',
  Gaming: '/gadgets/gaming.svg',
  'Smart Home': '/gadgets/smarthome.svg',
  Accessory: '/gadgets/accessory.svg',
};

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDateShort(dateInput: string | Date): string {
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getApiErrorMessage(err: unknown, fallback = 'Operation failed. Please try again.'): string {
  if (!err || typeof err !== 'object') return fallback;
  const maybeErr = err as {
    data?: { message?: string; errorSources?: Array<{ message?: string }> };
    error?: string;
    message?: string;
  };
  if (maybeErr.data?.message) {
    const firstDetail = maybeErr.data.errorSources?.[0]?.message;
    if (firstDetail && firstDetail !== maybeErr.data.message) {
      return `${maybeErr.data.message} (${firstDetail})`;
    }
    return maybeErr.data.message;
  }
  return maybeErr.error || maybeErr.message || fallback;
}
