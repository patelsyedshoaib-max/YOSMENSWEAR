export interface CustomerProfile {
  _id: string;
  fullName: string;
  mobileNumber: string;
  memberCode: string;
  createdAt: string;
  updatedAt: string;
}

export interface StampCard {
  _id: string;
  customerId: string;
  cardNumber: string;
  currentStamps: number;
  stampLimit: number;
  totalLifetimeStamps: number;
  cycleNumber: number;
  status: 'active' | 'completed';
  completedAt?: string;
  lastStampedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StampHistoryEntry {
  _id: string;
  customerId: string;
  cardId: string;
  cycleNumber: number;
  stampNumber: number;
  stampLimitAtTime: number;
  eventType: 'added' | 'cleared' | 'limit_increased' | 'cycle_started';
  note: string;
  adminId: string;
  adminName: string;
  createdAt: string;
}

export interface RewardRecord {
  _id: string;
  customerId: string;
  cardId: string;
  customerName: string;
  mobileNumber: string;
  cycleNumber: number;
  stampsCompleted: number;
  rewardTitle: string;
  status: 'ready' | 'redeemed';
  completedAt: string;
  redeemedAt?: string;
  redeemedByAdminId?: string;
  redeemedByAdminName?: string;
}

export interface CustomerSnapshot {
  customer: CustomerProfile;
  card: StampCard;
  stampHistory: StampHistoryEntry[];
  rewards: RewardRecord[];
}

export interface AdminUser {
  id: string;
  username: string;
  mobileNumber?: string;
  displayName: string;
}

export interface AdminDashboardStats {
  totalRegisteredCustomers: number;
  totalActiveCards: number;
  totalStampsGiven: number;
  totalCompletedCards: number;
  totalRewardsRedeemed: number;
  todaysNewCustomers: number;
}

export interface AdminCustomerRow {
  customer: CustomerProfile;
  card: StampCard | null;
  completedCardsCount: number;
  redeemedRewardsCount: number;
  pendingRewardsCount: number;
}

export interface ActivityLogEntry {
  _id: string;
  action:
    | 'ADMIN_BOOTSTRAP'
    | 'ADMIN_LOGIN'
    | 'ADD_STAMP'
    | 'INCREASE_STAMP_LIMIT'
    | 'CLEAR_STAMP'
    | 'REDEEM_AND_NEXT_CYCLE';
  adminId: string;
  adminUsername: string;
  customerId?: string;
  customerName?: string;
  customerMobile?: string;
  summary: string;
  metadata?: Record<string, string | number | boolean>;
  createdAt: string;
}
