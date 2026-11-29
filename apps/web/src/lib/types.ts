export interface CategoryDto {
  id: string;
  slug: string;
  name: string;
  iconKey: string;
  upcomingCount?: number;
}

export interface HostSummary {
  id: string;
  displayName: string;
  username: string;
  avatarUrl: string | null;
  bio?: string | null;
  hostedCount?: number;
}

export interface ActivityCardDto {
  id: string;
  title: string;
  description: string;
  startAt: string;
  endAt: string;
  timezone: string;
  areaLabel: string;
  publicPoint: { lat: number; lng: number };
  distanceKmRounded: number | null;
  existingCount: number;
  spotsNeeded: number;
  acceptedCount: number;
  spotsLeft: number;
  preferredGender: 'EVERYONE' | 'WOMEN' | 'MEN';
  coverUrl: string | null;
  state: 'OPEN' | 'FULL' | 'CLOSED' | 'IN_PROGRESS' | 'ENDED' | 'CANCELLED';
  category: CategoryDto;
  host: HostSummary;
}

export interface ActivityDetailDto extends ActivityCardDto {
  requirements: string | null;
  hostGender: string | null;
  joinPaused: boolean;
  allowLateJoin: boolean;
  status: 'PUBLISHED' | 'COMPLETED' | 'CANCELLED';
  cancelReason: string | null;
  materialUpdatedAt: string | null;
  participants: Array<{
    id: string;
    displayName: string;
    username: string;
    avatarUrl: string | null;
  }>;
  viewer: {
    isHost: boolean;
    isAccepted: boolean;
    participationId: string | null;
    participationStatus: string | null;
    canJoin: boolean;
  };
}

export interface PrivateLocationDto {
  lat: number;
  lng: number;
  address: string | null;
  instructions: string | null;
}

export interface MeDto {
  id: string;
  email: string;
  status: string;
  createdAt: string;
  profile: {
    userId: string;
    displayName: string;
    username: string;
    bio: string | null;
    avatarUrl: string | null;
    interests: string[];
    gender: 'WOMAN' | 'MAN' | 'NON_BINARY' | 'SELF_DESCRIBED' | null;
    genderSelfText: string | null;
    genderVisibility: 'PRIVATE' | 'ON_PROFILE';
  } | null;
  settings: {
    theme: 'SYSTEM' | 'LIGHT' | 'DARK';
    homeLabel: string | null;
    homeLat: number | null;
    homeLng: number | null;
    radiusKm: number;
    nearbyEnabled: boolean;
    nearbyAllCategories: boolean;
    emailActivityUpdates: boolean;
    categoryIds: string[];
  } | null;
  unreadNotifications: number;
}

export interface NotificationDto {
  id: string;
  type: string;
  title: string;
  body: string;
  activityId: string | null;
  activityTitle: string | null;
  actorName: string | null;
  actorAvatarUrl: string | null;
  readAt: string | null;
  createdAt: string;
}
