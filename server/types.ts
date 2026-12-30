export interface CustomerDoc {
  _id: string;
  fullName: string;
  mobileNumber: string;
  memberCode: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminDoc {
  _id: string;
  username: string;
  mobileNumber?: string;
  displayName: string;
  passwordHash: string;
  role: 'admin';
  createdAt: string;
  lastLoginAt?: string;
}

export type CardStatus = 'active' | 'completed';

export interface StampCardDoc {
  _id: string;
  customerId: string;
  cardNumber: string;
  currentStamps: number;
  stampLimit: number;
  totalLifetimeStamps: number;
  cycleNumber: number;
  status: CardStatus;
  completedAt?: string;
  lastStampedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type StampEventType = 'added' | 'cleared' | 'limit_increased' | 'cycle_started';

export interface StampHistoryDoc {
  _id: string;
  customerId: string;
  cardId: string;
  cycleNumber: number;
  stampNumber: number;
  stampLimitAtTime: number;
  eventType: StampEventType;
  note: string;
  adminId: string;
  adminName: string;
  createdAt: string;
}

export type RewardStatus = 'ready' | 'redeemed';

export interface RewardDoc {
  _id: string;
  customerId: string;
  cardId: string;
  customerName: string;
  mobileNumber: string;
  cycleNumber: number;
  stampsCompleted: number;
  rewardTitle: string;
  status: RewardStatus;
  completedAt: string;
  redeemedAt?: string;
  redeemedByAdminId?: string;
  redeemedByAdminName?: string;
}

export type ActivityActionType =
  | 'ADMIN_BOOTSTRAP'
  | 'ADMIN_LOGIN'
  | 'ADD_STAMP'
  | 'INCREASE_STAMP_LIMIT'
  | 'CLEAR_STAMP'
  | 'REDEEM_AND_NEXT_CYCLE';

export interface ActivityLogDoc {
  _id: string;
  action: ActivityActionType;
  adminId: string;
  adminUsername: string;
  customerId?: string;
  customerName?: string;
  customerMobile?: string;
  summary: string;
  metadata?: Record<string, string | number | boolean>;
  createdAt: string;
}

export interface OtpChallengeDoc {
  _id: string;
  mobileNumber: string;
  codeHash: string;
  expiresAt: string;
  attempts: number;
  createdAt: string;
}

export type CollectionName =
  | 'Customers'
  | 'Admins'
  | 'StampCards'
  | 'StampHistory'
  | 'Rewards'
  | 'ActivityLogs'
  | 'OtpChallenges';
