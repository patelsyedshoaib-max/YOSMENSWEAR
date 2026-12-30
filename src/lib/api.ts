import type {
  ActivityLogEntry,
  AdminCustomerRow,
  AdminDashboardStats,
  AdminUser,
  CustomerSnapshot,
  RewardRecord,
} from '../types/loyalty';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function apiRequest<T>(
  url: string,
  options: {
    method?: string;
    body?: unknown;
    token?: string | null;
    extraHeaders?: Record<string, string>;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.extraHeaders ?? {}),
  };
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const res = await fetch(url, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(
      typeof payload?.error === 'string'
        ? payload.error
        : `Request failed (${res.status})`,
      res.status
    );
  }
  return payload as T;
}

// =========================================================================
// CUSTOMER API
// =========================================================================

export function registerCustomer(fullName: string, mobileNumber: string) {
  return apiRequest<{ token: string; data: CustomerSnapshot }>(
    '/api/customers/register',
    {
      method: 'POST',
      body: { fullName, mobileNumber },
    }
  );
}

export function requestCustomerOtp(mobileNumber: string) {
  return apiRequest<{
    otpSent: boolean;
    maskedMobile: string;
    customerName: string;
    expiresInSeconds: number;
    previewOtp?: string;
  }>('/api/customers/request-otp', {
    method: 'POST',
    body: { mobileNumber },
  });
}

export function verifyCustomerOtp(mobileNumber: string, code: string) {
  return apiRequest<{ token: string; data: CustomerSnapshot }>(
    '/api/customers/verify-otp',
    {
      method: 'POST',
      body: { mobileNumber, code },
    }
  );
}

export function fetchCustomerProfile(token: string) {
  return apiRequest<{ data: CustomerSnapshot }>('/api/customer/me', {
    token,
  });
}

// =========================================================================
// HIDDEN ADMIN GATE & AUTH API
// =========================================================================

export function verifyAdminGatePin(pin: string) {
  return apiRequest<{
    gateToken: string;
    adminConfigured: boolean;
    envOverrideActive: boolean;
  }>('/api/admin/verify-gate-pin', {
    method: 'POST',
    body: { pin },
  });
}

export function bootstrapAdminAccount(
  gateToken: string,
  payload: {
    displayName: string;
    mobileNumber: string;
    username?: string;
    password: string;
  }
) {
  return apiRequest<{ token: string; admin: AdminUser }>('/api/admin/bootstrap', {
    method: 'POST',
    body: payload,
    extraHeaders: { 'X-Admin-Gate-Token': gateToken },
  });
}

export function loginAdminAccount(
  gateToken: string,
  payload: { identifier: string; password: string }
) {
  return apiRequest<{ token: string; admin: AdminUser }>('/api/admin/login', {
    method: 'POST',
    body: payload,
    extraHeaders: { 'X-Admin-Gate-Token': gateToken },
  });
}

// =========================================================================
// PROTECTED ADMIN DASHBOARD & STAMP OPERATIONS API
// =========================================================================

export function fetchAdminStats(token: string) {
  return apiRequest<{ stats: AdminDashboardStats }>('/api/admin/dashboard', {
    token,
  });
}

export function fetchAdminCustomers(token: string, query = '') {
  const qs = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : '';
  return apiRequest<{ customers: AdminCustomerRow[] }>(
    `/api/admin/customers${qs}`,
    { token }
  );
}

export function fetchAdminCustomerDetail(token: string, customerId: string) {
  return apiRequest<{ data: CustomerSnapshot }>(
    `/api/admin/customers/${encodeURIComponent(customerId)}`,
    { token }
  );
}

export function adminAddStamp(
  token: string,
  customerId: string,
  pin: string,
  note: string
) {
  return apiRequest<{
    message: string;
    completed: boolean;
    data: CustomerSnapshot;
  }>(`/api/admin/customers/${encodeURIComponent(customerId)}/stamp`, {
    method: 'POST',
    token,
    body: { pin, note },
  });
}

export function adminIncreaseStampLimit(
  token: string,
  customerId: string,
  pin: string,
  newLimit: number
) {
  return apiRequest<{ message: string; data: CustomerSnapshot }>(
    `/api/admin/customers/${encodeURIComponent(customerId)}/limit`,
    {
      method: 'PATCH',
      token,
      body: { pin, newLimit },
    }
  );
}

export function adminClearStamps(
  token: string,
  customerId: string,
  pin: string,
  reason: string
) {
  return apiRequest<{ message: string; data: CustomerSnapshot }>(
    `/api/admin/customers/${encodeURIComponent(customerId)}/clear`,
    {
      method: 'POST',
      token,
      body: { pin, confirm: true, reason },
    }
  );
}

export function adminRedeemAndStartNextCycle(
  token: string,
  customerId: string,
  pin: string
) {
  return apiRequest<{ message: string; data: CustomerSnapshot }>(
    `/api/admin/customers/${encodeURIComponent(customerId)}/next-cycle`,
    {
      method: 'POST',
      token,
      body: { pin },
    }
  );
}

export function fetchAdminRewards(token: string) {
  return apiRequest<{ rewards: RewardRecord[] }>('/api/admin/rewards', {
    token,
  });
}

export function fetchAdminActivityLogs(token: string) {
  return apiRequest<{ logs: ActivityLogEntry[] }>('/api/admin/activity-logs', {
    token,
  });
}

// =========================================================================
// AUTHENTICATED SSE STREAM (Bearer header — never puts token in URL)
// =========================================================================

export function subscribeToEvents(
  url: string,
  token: string,
  onEvent: (eventName: string, data: Record<string, unknown>) => void
): () => void {
  const controller = new AbortController();
  let stopped = false;
  let retryTimeout: ReturnType<typeof setTimeout> | null = null;
  let pollInterval: ReturnType<typeof setInterval> | null = null;

  const startPollingFallback = () => {
    if (stopped || pollInterval) return;
    pollInterval = setInterval(() => {
      if (stopped) return;
      if (url.includes('/customer/')) {
        onEvent('card_updated', {});
      } else {
        onEvent('loyalty_changed', {});
      }
    }, 5000);
  };

  const connect = async () => {
    if (stopped) return;
    try {
      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'text/event-stream',
        },
        signal: controller.signal,
      });

      // On Netlify serverless deployments, stream endpoints respond 204 to avoid function timeouts
      if (res.status === 204) {
        startPollingFallback();
        return;
      }

      if (!res.ok || !res.body) {
        throw new Error(`Stream unavailable (${res.status})`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (!stopped) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const frames = buffer.split('\n\n');
        buffer = frames.pop() ?? '';

        for (const frame of frames) {
          const lines = frame.split('\n');
          let eventName = 'message';
          let dataRaw = '';
          for (const line of lines) {
            if (line.startsWith('event:')) {
              eventName = line.slice(6).trim();
            } else if (line.startsWith('data:')) {
              dataRaw += line.slice(5).trim();
            }
          }
          if (dataRaw) {
            try {
              const parsed = JSON.parse(dataRaw) as Record<string, unknown>;
              onEvent(eventName, parsed);
            } catch {
              // Ignore non-JSON frames
            }
          }
        }
      }
    } catch {
      // Reconnect quietly if not stopped
    }

    if (!stopped) {
      retryTimeout = setTimeout(connect, 4000);
    }
  };

  void connect();

  return () => {
    stopped = true;
    controller.abort();
    if (retryTimeout) clearTimeout(retryTimeout);
    if (pollInterval) clearInterval(pollInterval);
  };
}

// =========================================================================
// FORMATTING HELPERS
// =========================================================================

export function formatDateTime(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(d);
}

export function formatShortDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(d);
}

export function getSafeExternalUrl(raw: string | undefined, fallback: string): string {
  if (!raw) return fallback;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}
