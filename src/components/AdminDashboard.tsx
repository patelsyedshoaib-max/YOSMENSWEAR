import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Award,
  ChevronLeft,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import {
  adminAddStamp,
  adminClearStamps,
  adminIncreaseStampLimit,
  adminRedeemAndStartNextCycle,
  fetchAdminActivityLogs,
  fetchAdminCustomerDetail,
  fetchAdminCustomers,
  fetchAdminRewards,
  fetchAdminStats,
  formatDateTime,
  formatShortDate,
  subscribeToEvents,
} from '../lib/api';
import type {
  ActivityLogEntry,
  AdminCustomerRow,
  AdminDashboardStats,
  AdminUser,
  CustomerSnapshot,
  RewardRecord,
} from '../types/loyalty';
import { YosMonogram } from './ClothingIcons';
import { DigitalStampCard } from './DigitalStampCard';
import { PinActionModal, type PinActionType } from './PinActionModal';

interface AdminDashboardProps {
  token: string;
  admin: AdminUser;
  onLogout: () => void;
}

type AdminSection = 'customers' | 'rewards' | 'activity';

export function AdminDashboard({ token, admin, onLogout }: AdminDashboardProps) {
  const [section, setSection] = useState<AdminSection>('customers');
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [customers, setCustomers] = useState<AdminCustomerRow[]>([]);
  const [rewards, setRewards] = useState<RewardRecord[]>([]);
  const [logs, setLogs] = useState<ActivityLogEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [rewardFilter, setRewardFilter] = useState<'all' | 'ready' | 'redeemed'>('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Selected customer detail panel
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<CustomerSnapshot | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailTab, setDetailTab] = useState<'stamps' | 'rewards'>('stamps');
  const [justStamped, setJustStamped] = useState(false);

  // PIN-locked action modal
  const [pinModalAction, setPinModalAction] = useState<PinActionType | null>(null);

  const loadOverview = useCallback(
    async (silent = false) => {
      if (!silent) setRefreshing(true);
      setError(null);
      try {
        const [statsRes, custRes, rwdRes, logRes] = await Promise.all([
          fetchAdminStats(token),
          fetchAdminCustomers(token, searchQuery),
          fetchAdminRewards(token),
          fetchAdminActivityLogs(token),
        ]);
        setStats(statsRes.stats);
        setCustomers(custRes.customers);
        setRewards(rwdRes.rewards);
        setLogs(logRes.logs);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load dashboard data.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token, searchQuery]
  );

  const loadCustomerDetail = useCallback(
    async (customerId: string) => {
      setDetailLoading(true);
      try {
        const res = await fetchAdminCustomerDetail(token, customerId);
        setSelectedDetail(res.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load customer card.');
      } finally {
        setDetailLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadOverview();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadOverview]);

  // Real-time SSE updates when customers register or cards update
  useEffect(() => {
    const unsubscribe = subscribeToEvents('/api/admin/stream', token, (eventName) => {
      if (eventName === 'customer_registered' || eventName === 'loyalty_changed') {
        void loadOverview(true);
        if (selectedCustomerId) {
          void loadCustomerDetail(selectedCustomerId);
        }
      }
    });
    return unsubscribe;
  }, [token, loadOverview, selectedCustomerId, loadCustomerDetail]);

  const handleOpenCustomer = (customerId: string) => {
    setSelectedCustomerId(customerId);
    setDetailTab('stamps');
    void loadCustomerDetail(customerId);
  };

  const handleAddStamp = async (pin: string, note: string) => {
    if (!selectedDetail) throw new Error('No customer selected.');
    const res = await adminAddStamp(token, selectedDetail.customer._id, pin, note);
    setSelectedDetail(res.data);
    setJustStamped(true);
    setTimeout(() => setJustStamped(false), 1800);
    void loadOverview(true);
    return res.message;
  };

  const handleIncreaseLimit = async (pin: string, newLimit: number) => {
    if (!selectedDetail) throw new Error('No customer selected.');
    const res = await adminIncreaseStampLimit(
      token,
      selectedDetail.customer._id,
      pin,
      newLimit
    );
    setSelectedDetail(res.data);
    void loadOverview(true);
    return res.message;
  };

  const handleClearStamp = async (pin: string, reason: string) => {
    if (!selectedDetail) throw new Error('No customer selected.');
    const res = await adminClearStamps(token, selectedDetail.customer._id, pin, reason);
    setSelectedDetail(res.data);
    void loadOverview(true);
    return res.message;
  };

  const handleNextCycle = async (pin: string) => {
    if (!selectedDetail) throw new Error('No customer selected.');
    const res = await adminRedeemAndStartNextCycle(
      token,
      selectedDetail.customer._id,
      pin
    );
    setSelectedDetail(res.data);
    void loadOverview(true);
    return res.message;
  };

  const filteredCustomers = useMemo(() => {
    return customers.filter((row) => {
      if (statusFilter === 'all') return true;
      const isCompleted =
        row.card &&
        (row.card.status === 'completed' || row.card.currentStamps >= row.card.stampLimit);
      return statusFilter === 'completed' ? Boolean(isCompleted) : !isCompleted;
    });
  }, [customers, statusFilter]);

  const filteredRewards = useMemo(() => {
    return rewards.filter((r) =>
      rewardFilter === 'all' ? true : r.status === rewardFilter
    );
  }, [rewards, rewardFilter]);

  const statItems = [
    { label: 'Total Registered Customers', value: stats?.totalRegisteredCustomers ?? 0 },
    { label: 'Total Active Cards', value: stats?.totalActiveCards ?? 0 },
    { label: 'Total Stamps Given', value: stats?.totalStampsGiven ?? 0, accent: true },
    { label: 'Total Completed Cards', value: stats?.totalCompletedCards ?? 0 },
    { label: 'Total Rewards Redeemed', value: stats?.totalRewardsRedeemed ?? 0 },
    { label: "Today's New Customers", value: stats?.todaysNewCustomers ?? 0 },
  ];

  const isSelectedCardFull =
    selectedDetail != null &&
    (selectedDetail.card.currentStamps >= selectedDetail.card.stampLimit ||
      selectedDetail.card.status === 'completed');

  return (
    <div className="flex min-h-screen bg-[#0B0B0C] text-[#F8F7F4]">
      {/* Desktop Sidebar (240px structured console per SaaS Dashboard reference) */}
      <aside className="hidden w-60 shrink-0 flex-col justify-between border-r border-white/10 bg-[#0F0F11] lg:flex">
        <div>
          <div className="flex items-center gap-3 border-b border-white/10 px-6 py-5">
            <YosMonogram className="h-8 w-8 text-[#C9A24B]" />
            <div>
              <p className="font-editorial text-lg font-semibold tracking-[0.14em] text-[#F8F7F4]">
                YOS ADMIN
              </p>
              <p className="text-xs text-[#8E8B84]">Loyalty Console</p>
            </div>
          </div>

          <nav className="space-y-1 p-3" aria-label="Admin sections">
            <button
              type="button"
              onClick={() => {
                setSection('customers');
                setSelectedCustomerId(null);
              }}
              className={`flex min-h-[42px] w-full items-center gap-3 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                section === 'customers'
                  ? 'bg-[#C9A24B]/16 text-[#E2C478]'
                  : 'text-[#A9A69E] hover:bg-white/[0.04] hover:text-[#F8F7F4]'
              }`}
            >
              <Users className="h-4 w-4 shrink-0" />
              <span className="whitespace-nowrap">Customers</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSection('rewards');
                setSelectedCustomerId(null);
              }}
              className={`flex min-h-[42px] w-full items-center gap-3 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                section === 'rewards'
                  ? 'bg-[#C9A24B]/16 text-[#E2C478]'
                  : 'text-[#A9A69E] hover:bg-white/[0.04] hover:text-[#F8F7F4]'
              }`}
            >
              <Award className="h-4 w-4 shrink-0" />
              <span className="whitespace-nowrap">Rewards</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSection('activity');
                setSelectedCustomerId(null);
              }}
              className={`flex min-h-[42px] w-full items-center gap-3 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                section === 'activity'
                  ? 'bg-[#C9A24B]/16 text-[#E2C478]'
                  : 'text-[#A9A69E] hover:bg-white/[0.04] hover:text-[#F8F7F4]'
              }`}
            >
              <Activity className="h-4 w-4 shrink-0" />
              <span className="whitespace-nowrap">Activity Log</span>
            </button>
          </nav>
        </div>

        <div className="border-t border-white/10 p-4">
          <p className="truncate text-xs font-medium text-[#F8F7F4]">{admin.displayName}</p>
          <p className="truncate font-mono text-[11px] text-[#8E8B84] tabular-nums">
            {admin.mobileNumber || `@${admin.username}`}
          </p>
          <button
            type="button"
            onClick={onLogout}
            className="mt-3 flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-white/12 bg-[#141416] px-3 py-2 text-xs font-medium text-[#D6D3CB] transition-colors hover:border-red-500/40 hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar Contract: Breadcrumb left, Refresh/Sign Out right */}
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-white/10 bg-[#0B0B0C]/92 px-6 py-4 backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-2 text-sm">
            <span className="font-editorial text-lg font-semibold tracking-[0.12em] text-[#F8F7F4] lg:hidden whitespace-nowrap">
              YOS ADMIN
            </span>
            <span className="hidden text-[#8E8B84] lg:inline">YOS MEN&apos;S WEAR /</span>
            <span className="truncate font-medium text-[#F8F7F4]">
              {selectedCustomerId && selectedDetail
                ? `Customers / ${selectedDetail.customer.fullName}`
                : section === 'customers'
                ? 'Customer Loyalty Cards'
                : section === 'rewards'
                ? 'Completed Cards & Rewards'
                : 'Security & Activity Log'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                void loadOverview();
                if (selectedCustomerId) void loadCustomerDetail(selectedCustomerId);
              }}
              disabled={refreshing}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-white/12 bg-[#141416] px-3.5 py-2 text-xs font-medium text-[#D6D3CB] transition-colors hover:border-[#C9A24B]/50 hover:text-[#F8F7F4] whitespace-nowrap"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-white/12 bg-[#141416] px-3.5 py-2 text-xs font-medium text-[#D6D3CB] transition-colors hover:border-red-500/40 hover:text-red-300 lg:hidden whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Exit</span>
            </button>
          </div>
        </header>

        {/* Mobile Section Switcher */}
        <div className="flex items-center gap-1 border-b border-white/10 bg-[#0F0F11] px-4 py-2 lg:hidden">
          {(['customers', 'rewards', 'activity'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setSection(tab);
                setSelectedCustomerId(null);
              }}
              className={`min-h-[38px] flex-1 rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                section === tab
                  ? 'bg-[#C9A24B] text-[#0B0B0C]'
                  : 'text-[#A9A69E] hover:text-[#F8F7F4]'
              }`}
            >
              {tab === 'activity' ? 'Activity Log' : tab}
            </button>
          ))}
        </div>

        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
          {error && (
            <div
              role="alert"
              className="mb-6 rounded-lg border border-red-500/35 bg-red-500/10 px-4 py-3 text-xs text-red-200"
            >
              {error}
            </div>
          )}

          {/* 6 Required Admin Statistics in Clean Hairline Grid */}
          {!selectedCustomerId && (
            <section
              aria-label="Store loyalty metrics"
              className="grid grid-cols-2 divide-x divide-y divide-white/10 rounded-xl border border-white/10 bg-[#141416] sm:grid-cols-3 lg:grid-cols-6 lg:divide-y-0"
            >
              {statItems.map((item) => (
                <div key={item.label} className="p-4 sm:p-5">
                  <p className="text-[11px] leading-snug text-[#9E9B93]">{item.label}</p>
                  <p
                    className={`mt-2 font-mono text-2xl font-semibold tabular-nums ${
                      item.accent ? 'text-[#E2C478]' : 'text-[#F8F7F4]'
                    }`}
                  >
                    {loading ? '—' : item.value}
                  </p>
                </div>
              ))}
            </section>
          )}

          {/* =============================================================== */}
          {/* INDIVIDUAL CUSTOMER CARD DETAIL & STAMP MANAGEMENT              */}
          {/* =============================================================== */}
          {selectedCustomerId ? (
            <div>
              <button
                type="button"
                onClick={() => {
                  setSelectedCustomerId(null);
                  setSelectedDetail(null);
                }}
                className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-[#A9A69E] transition-colors hover:text-[#F8F7F4]"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Back to All Customers</span>
              </button>

              {detailLoading || !selectedDetail ? (
                <div className="rounded-xl border border-white/10 bg-[#141416] p-12 text-center text-sm text-[#8E8B84]">
                  Loading customer card...
                </div>
              ) : (
                <div className="space-y-8">
                  {/* Customer Header + PIN-Locked Action Bar */}
                  <div className="flex flex-col items-start justify-between gap-5 border-b border-white/10 pb-6 lg:flex-row lg:items-end">
                    <div>
                      <p className="text-xs text-[#C9A24B]">
                        Member {selectedDetail.customer.memberCode} · Joined{' '}
                        {formatShortDate(selectedDetail.customer.createdAt)}
                      </p>
                      <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#F8F7F4]">
                        {selectedDetail.customer.fullName}
                      </h1>
                      <p className="mt-1 font-mono text-xs text-[#A9A69E] tabular-nums">
                        {selectedDetail.customer.mobileNumber} · Lifetime Stamps:{' '}
                        {selectedDetail.card.totalLifetimeStamps}
                      </p>
                    </div>

                    {/* All Stamp Management Controls (Every one PIN-locked on backend) */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      {!isSelectedCardFull && (
                        <button
                          type="button"
                          onClick={() => setPinModalAction('add-stamp')}
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#C9A24B] px-4 py-2 text-xs font-semibold text-[#0B0B0C] transition-colors hover:bg-[#DFC070] whitespace-nowrap shrink-0"
                        >
                          <Plus className="h-4 w-4" />
                          <span>Add Stamp</span>
                        </button>
                      )}

                      {isSelectedCardFull && (
                        <button
                          type="button"
                          onClick={() => setPinModalAction('next-cycle')}
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#C9A24B] px-4 py-2 text-xs font-semibold text-[#0B0B0C] transition-colors hover:bg-[#DFC070] whitespace-nowrap shrink-0"
                        >
                          <Award className="h-4 w-4" />
                          <span>Redeem &amp; Start Next Cycle</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setPinModalAction('increase-limit')}
                        disabled={selectedDetail.card.stampLimit >= 24}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/15 bg-[#141416] px-4 py-2 text-xs font-medium text-[#F8F7F4] transition-colors hover:border-[#C9A24B]/60 hover:text-[#E2C478] disabled:opacity-45 whitespace-nowrap shrink-0"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                        <span>Increase Stamp Limit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPinModalAction('clear-stamp')}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-red-500/35 bg-red-500/10 px-4 py-2 text-xs font-medium text-red-200 transition-colors hover:border-red-400 hover:bg-red-500/20 whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Clear Stamp</span>
                      </button>
                    </div>
                  </div>

                  {/* Live Digital Stamp Card Preview */}
                  <DigitalStampCard
                    customer={selectedDetail.customer}
                    card={selectedDetail.card}
                    compact
                    justStamped={justStamped}
                  />

                  {/* Customer Stamp History & Reward History */}
                  <div className="rounded-xl border border-white/10 bg-[#141416]">
                    <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                      <div className="flex items-center gap-1 rounded-lg bg-[#0B0B0C] p-1">
                        <button
                          type="button"
                          onClick={() => setDetailTab('stamps')}
                          className={`min-h-[34px] rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                            detailTab === 'stamps'
                              ? 'bg-[#C9A24B] text-[#0B0B0C]'
                              : 'text-[#A9A69E] hover:text-[#F8F7F4]'
                          }`}
                        >
                          Stamp History ({selectedDetail.stampHistory.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setDetailTab('rewards')}
                          className={`min-h-[34px] rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                            detailTab === 'rewards'
                              ? 'bg-[#C9A24B] text-[#0B0B0C]'
                              : 'text-[#A9A69E] hover:text-[#F8F7F4]'
                          }`}
                        >
                          Reward History ({selectedDetail.rewards.length})
                        </button>
                      </div>
                    </div>

                    {detailTab === 'stamps' ? (
                      selectedDetail.stampHistory.length === 0 ? (
                        <p className="px-6 py-10 text-center text-xs text-[#8E8B84]">
                          No stamp records yet for this customer. Click &ldquo;Add Stamp&rdquo;
                          above to issue their first stamp.
                        </p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead className="border-b border-white/10 text-[#8E8B84]">
                              <tr>
                                <th className="px-6 py-3 font-medium">Event</th>
                                <th className="px-6 py-3 font-medium">Cycle</th>
                                <th className="px-6 py-3 font-medium">Notes</th>
                                <th className="px-6 py-3 font-medium">Staff</th>
                                <th className="px-6 py-3 text-right font-medium">Date &amp; Time</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/[0.06]">
                              {selectedDetail.stampHistory.map((h) => (
                                <tr key={h._id} className="hover:bg-white/[0.02]">
                                  <td className="px-6 py-3.5 font-medium text-[#F8F7F4] whitespace-nowrap">
                                    {h.eventType === 'added'
                                      ? `Stamp ${h.stampNumber}/${h.stampLimitAtTime}`
                                      : h.eventType === 'limit_increased'
                                      ? `Limit → ${h.stampLimitAtTime}`
                                      : h.eventType === 'cycle_started'
                                      ? `Cycle ${h.cycleNumber} Started`
                                      : 'Stamps Cleared'}
                                  </td>
                                  <td className="px-6 py-3.5 font-mono text-[#A9A69E] tabular-nums">
                                    Cycle {h.cycleNumber}
                                  </td>
                                  <td className="px-6 py-3.5 text-[#D6D3CB]">{h.note}</td>
                                  <td className="px-6 py-3.5 text-[#A9A69E] whitespace-nowrap">
                                    {h.adminName}
                                  </td>
                                  <td className="px-6 py-3.5 text-right font-mono text-[#8E8B84] tabular-nums whitespace-nowrap">
                                    {formatDateTime(h.createdAt)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )
                    ) : selectedDetail.rewards.length === 0 ? (
                      <p className="px-6 py-10 text-center text-xs text-[#8E8B84]">
                        No completed cards or rewards recorded yet.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="border-b border-white/10 text-[#8E8B84]">
                            <tr>
                              <th className="px-6 py-3 font-medium">Reward</th>
                              <th className="px-6 py-3 font-medium">Stamps</th>
                              <th className="px-6 py-3 font-medium">Status</th>
                              <th className="px-6 py-3 font-medium">Completed</th>
                              <th className="px-6 py-3 text-right font-medium">Redeemed</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/[0.06]">
                            {selectedDetail.rewards.map((r) => (
                              <tr key={r._id} className="hover:bg-white/[0.02]">
                                <td className="px-6 py-3.5 font-medium text-[#F8F7F4]">
                                  {r.rewardTitle}
                                </td>
                                <td className="px-6 py-3.5 font-mono text-[#A9A69E] tabular-nums">
                                  {r.stampsCompleted}
                                </td>
                                <td
                                  className={`px-6 py-3.5 font-medium ${
                                    r.status === 'ready' ? 'text-[#E2C478]' : 'text-[#A9A69E]'
                                  }`}
                                >
                                  {r.status === 'ready' ? 'Ready to Redeem' : 'Redeemed'}
                                </td>
                                <td className="px-6 py-3.5 font-mono text-[#8E8B84] tabular-nums whitespace-nowrap">
                                  {formatDateTime(r.completedAt)}
                                </td>
                                <td className="px-6 py-3.5 text-right font-mono text-[#8E8B84] tabular-nums whitespace-nowrap">
                                  {r.redeemedAt ? formatDateTime(r.redeemedAt) : 'Pending'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : section === 'customers' ? (
            /* ============================================================= */
            /* CUSTOMERS DIRECTORY & SEARCH                                  */
            /* ============================================================= */
            <section className="mt-8 rounded-xl border border-white/10 bg-[#141416]">
              <div className="flex flex-col items-stretch justify-between gap-4 border-b border-white/10 p-5 sm:flex-row sm:items-center">
                <div className="relative flex-1 max-w-md">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7B7973]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search customer by name, mobile, or card ID..."
                    aria-label="Search customers"
                    className="h-10 w-full rounded-lg border border-white/12 bg-[#0B0B0C] pr-4 pl-10 text-sm text-[#F8F7F4] placeholder-[#686661] focus:border-[#C9A24B] focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-1 rounded-lg bg-[#0B0B0C] p-1">
                  {(['all', 'active', 'completed'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setStatusFilter(tab)}
                      className={`min-h-[34px] rounded-md px-3.5 py-1.5 text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                        statusFilter === tab
                          ? 'bg-[#C9A24B] text-[#0B0B0C]'
                          : 'text-[#A9A69E] hover:text-[#F8F7F4]'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              {loading ? (
                <div className="p-10 text-center text-xs text-[#8E8B84]">
                  Loading registered customers...
                </div>
              ) : filteredCustomers.length === 0 ? (
                <div className="px-6 py-14 text-center">
                  <Users className="mx-auto h-7 w-7 text-[#55544F]" />
                  <p className="mt-3 text-sm font-medium text-[#D6D3CB]">
                    {searchQuery
                      ? 'No customers match your search'
                      : 'No registered customers yet'}
                  </p>
                  <p className="mt-1 text-xs text-[#8E8B84]">
                    {searchQuery
                      ? 'Try searching by a different name or mobile number.'
                      : 'Customers who register from the storefront will appear here automatically.'}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-white/10 text-[#8E8B84]">
                      <tr>
                        <th className="px-5 py-3.5 font-medium">Customer</th>
                        <th className="px-5 py-3.5 font-medium">Mobile</th>
                        <th className="px-5 py-3.5 font-medium">Stamp Progress</th>
                        <th className="px-5 py-3.5 font-medium">Status</th>
                        <th className="px-5 py-3.5 font-medium">Completed</th>
                        <th className="px-5 py-3.5 text-right font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {filteredCustomers.map((row) => {
                        const card = row.card;
                        const current = card?.currentStamps ?? 0;
                        const limit = card?.stampLimit ?? 6;
                        const ratio = Math.min(100, Math.round((current / Math.max(1, limit)) * 100));
                        const completed = card?.status === 'completed' || current >= limit;

                        return (
                          <tr
                            key={row.customer._id}
                            onClick={() => handleOpenCustomer(row.customer._id)}
                            className="cursor-pointer transition-colors hover:bg-white/[0.03]"
                          >
                            <td className="px-5 py-4">
                              <p className="text-sm font-medium text-[#F8F7F4]">
                                {row.customer.fullName}
                              </p>
                              <p className="font-mono text-[11px] text-[#8E8B84] tabular-nums">
                                {row.customer.memberCode} · Cycle {card?.cycleNumber ?? 1}
                              </p>
                            </td>
                            <td className="px-5 py-4 font-mono text-[#D6D3CB] tabular-nums whitespace-nowrap">
                              {row.customer.mobileNumber}
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/10">
                                  <div
                                    className="h-full rounded-full bg-[#C9A24B]"
                                    style={{ width: `${ratio}%` }}
                                  />
                                </div>
                                <span className="font-mono text-xs font-medium text-[#F8F7F4] tabular-nums">
                                  {current}/{limit}
                                </span>
                              </div>
                            </td>
                            <td className="px-5 py-4 whitespace-nowrap">
                              <span
                                className={`text-xs font-medium ${
                                  completed ? 'text-[#E2C478]' : 'text-[#A9A69E]'
                                }`}
                              >
                                {completed ? 'Reward Ready' : 'Active'}
                              </span>
                            </td>
                            <td className="px-5 py-4 font-mono text-[#A9A69E] tabular-nums">
                              {row.completedCardsCount}
                            </td>
                            <td className="px-5 py-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenCustomer(row.customer._id);
                                }}
                                className="min-h-[34px] rounded-md border border-white/12 bg-[#0B0B0C] px-3 py-1.5 text-xs font-medium text-[#E2C478] transition-colors hover:border-[#C9A24B]"
                              >
                                Open Card
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ) : section === 'rewards' ? (
            /* ============================================================= */
            /* GLOBAL REWARDS HISTORY                                        */
            /* ============================================================= */
            <section className="mt-8 rounded-xl border border-white/10 bg-[#141416]">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 p-5">
                <div>
                  <h2 className="font-editorial text-2xl font-semibold text-[#F8F7F4]">
                    Completed Cards &amp; Rewards
                  </h2>
                  <p className="text-xs text-[#8E8B84]">
                    All earned customer privileges across every cycle
                  </p>
                </div>

                <div className="flex items-center gap-1 rounded-lg bg-[#0B0B0C] p-1">
                  {(['all', 'ready', 'redeemed'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setRewardFilter(tab)}
                      className={`min-h-[34px] rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        rewardFilter === tab
                          ? 'bg-[#C9A24B] text-[#0B0B0C]'
                          : 'text-[#A9A69E] hover:text-[#F8F7F4]'
                      }`}
                    >
                      {tab === 'all' ? 'All' : tab === 'ready' ? 'Ready' : 'Redeemed'}
                    </button>
                  ))}
                </div>
              </div>

              {filteredRewards.length === 0 ? (
                <div className="px-6 py-14 text-center text-xs text-[#8E8B84]">
                  No completed rewards in this view yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-white/10 text-[#8E8B84]">
                      <tr>
                        <th className="px-5 py-3.5 font-medium">Customer</th>
                        <th className="px-5 py-3.5 font-medium">Reward</th>
                        <th className="px-5 py-3.5 font-medium">Stamps</th>
                        <th className="px-5 py-3.5 font-medium">Status</th>
                        <th className="px-5 py-3.5 text-right font-medium">Completed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {filteredRewards.map((r) => (
                        <tr
                          key={r._id}
                          onClick={() => handleOpenCustomer(r.customerId)}
                          className="cursor-pointer hover:bg-white/[0.03]"
                        >
                          <td className="px-5 py-4">
                            <p className="font-medium text-[#F8F7F4]">{r.customerName}</p>
                            <p className="font-mono text-[11px] text-[#8E8B84] tabular-nums">
                              {r.mobileNumber}
                            </p>
                          </td>
                          <td className="px-5 py-4 text-[#D6D3CB]">{r.rewardTitle}</td>
                          <td className="px-5 py-4 font-mono text-[#A9A69E] tabular-nums">
                            {r.stampsCompleted}
                          </td>
                          <td
                            className={`px-5 py-4 font-medium ${
                              r.status === 'ready' ? 'text-[#E2C478]' : 'text-[#9E9B93]'
                            }`}
                          >
                            {r.status === 'ready' ? 'Ready to Redeem' : 'Redeemed'}
                          </td>
                          <td className="px-5 py-4 text-right font-mono text-[#8E8B84] tabular-nums whitespace-nowrap">
                            {formatDateTime(r.completedAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ) : (
            /* ============================================================= */
            /* ADMIN SECURITY & ACTIVITY AUDIT LOG                           */
            /* ============================================================= */
            <section className="mt-8 rounded-xl border border-white/10 bg-[#141416]">
              <div className="border-b border-white/10 p-5">
                <h2 className="font-editorial text-2xl font-semibold text-[#F8F7F4]">
                  Activity Audit Log
                </h2>
                <p className="text-xs text-[#8E8B84]">
                  Permanent record of stamp additions, limit changes, resets, and redemptions
                </p>
              </div>

              {logs.length === 0 ? (
                <div className="px-6 py-14 text-center text-xs text-[#8E8B84]">
                  No activity logged yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-white/10 text-[#8E8B84]">
                      <tr>
                        <th className="px-5 py-3.5 font-medium">Action</th>
                        <th className="px-5 py-3.5 font-medium">Details</th>
                        <th className="px-5 py-3.5 font-medium">Admin</th>
                        <th className="px-5 py-3.5 text-right font-medium">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {logs.map((entry) => (
                        <tr key={entry._id} className="hover:bg-white/[0.02]">
                          <td className="px-5 py-3.5 font-medium text-[#E2C478] whitespace-nowrap">
                            {entry.action === 'ADD_STAMP'
                              ? 'Stamp Added'
                              : entry.action === 'INCREASE_STAMP_LIMIT'
                              ? 'Limit Increased'
                              : entry.action === 'CLEAR_STAMP'
                              ? 'Stamps Cleared'
                              : entry.action === 'REDEEM_AND_NEXT_CYCLE'
                              ? 'Reward Redeemed'
                              : entry.action === 'ADMIN_BOOTSTRAP'
                              ? 'Admin Setup'
                              : 'Admin Sign In'}
                          </td>
                          <td className="px-5 py-3.5 text-[#D6D3CB]">{entry.summary}</td>
                          <td className="px-5 py-3.5 font-mono text-[#A9A69E] whitespace-nowrap">
                            @{entry.adminUsername}
                          </td>
                          <td className="px-5 py-3.5 text-right font-mono text-[#8E8B84] tabular-nums whitespace-nowrap">
                            {formatDateTime(entry.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </main>
      </div>

      {/* PIN-Locked Action Modal */}
      {selectedDetail && (
        <PinActionModal
          open={pinModalAction !== null}
          action={pinModalAction}
          customerName={selectedDetail.customer.fullName}
          currentStamps={selectedDetail.card.currentStamps}
          currentLimit={selectedDetail.card.stampLimit}
          cycleNumber={selectedDetail.card.cycleNumber}
          onClose={() => setPinModalAction(null)}
          onConfirmAddStamp={handleAddStamp}
          onConfirmIncreaseLimit={handleIncreaseLimit}
          onConfirmClearStamp={handleClearStamp}
          onConfirmNextCycle={handleNextCycle}
        />
      )}
    </div>
  );
}
