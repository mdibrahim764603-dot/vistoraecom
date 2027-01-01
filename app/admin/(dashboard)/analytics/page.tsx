'use client';
import { useCallback, useEffect, useState } from 'react';
import {
  Activity, Users, Eye, TrendingUp, RefreshCw, Globe,
  Monitor, Smartphone, Tablet, ExternalLink, Clock, Pause, Play,
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip,
} from 'recharts';
import AdminShell, { ToastState } from '../components/AdminShell';

interface AnalyticsData {
  summary: {
    liveUsers: number;
    totalUsers: number;
    todayUsers: number;
    newUsersToday: number;
    todayPageViews: number;
    totalPageViews: number;
  };
  activeNow: Array<{
    id: string;
    path: string;
    device: 'mobile' | 'tablet' | 'desktop';
    browser: string;
    country: string;
    city: string;
    lastSeenAt: string;
    pageViews: number;
  }>;
  dailySeries: Array<{
    date: string;
    label: string;
    users: number;
    pageViews: number;
  }>;
  topPages: Array<{ path: string; views: number; users: number }>;
  devices: Array<{ device: string; count: number }>;
  topReferrers: Array<{ referrer: string; count: number }>;
  topCountries: Array<{ country: string; count: number }>;
  updatedAt: string;
}

function formatSecondsAgo(iso: string): string {
  const diff = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diff < 10) return 'Just now';
  if (diff < 60) return `${diff}s ago`;
  return `${Math.floor(diff / 60)}m ago`;
}

function DeviceIcon({ device }: { device: string }) {
  if (device === 'mobile') return <Smartphone size={14} className="text-[#c9a96e]" />;
  if (device === 'tablet') return <Tablet size={14} className="text-[#c9a96e]" />;
  return <Monitor size={14} className="text-[#c9a96e]" />;
}

export default function LiveAnalyticsPage() {
  const [toast, setToast] = useState<ToastState>(null);
  const [range, setRange] = useState<'7d' | '30d' | '90d'>('7d');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState<AnalyticsData | null>(null);

  const loadData = useCallback(async (silent = false) => {
    if (!silent) setRefreshing(true);
    try {
      const res = await fetch(`/api/admin/analytics?range=${range}`, { cache: 'no-store' });
      const json = await res.json();
      if (json.success && json.data) {
        setData(json.data);
      } else if (!silent) {
        setToast({ msg: json.message || 'Failed to load analytics', type: 'error' });
      }
    } catch {
      if (!silent) setToast({ msg: 'Network error loading analytics', type: 'error' });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [range]);

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  useEffect(() => {
    if (!autoRefresh) return;
    const timer = setInterval(() => loadData(true), 10000);
    return () => clearInterval(timer);
  }, [autoRefresh, loadData]);

  const summary = data?.summary ?? {
    liveUsers: 0,
    totalUsers: 0,
    todayUsers: 0,
    newUsersToday: 0,
    todayPageViews: 0,
    totalPageViews: 0,
  };

  const totalDevices = (data?.devices || []).reduce((acc, d) => acc + d.count, 0) || 1;

  return (
    <AdminShell title="Live Analytics" toast={toast} setToast={setToast}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-semibold text-t-primary">Live User & Traffic Analytics</h2>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <span className={`w-2 h-2 rounded-full bg-emerald-400 ${autoRefresh ? 'animate-pulse' : ''}`} />
              {autoRefresh ? 'LIVE' : 'PAUSED'}
            </span>
          </div>
          <p className="text-xs text-t-muted mt-1">
            Real-time active visitors, total website users, and traffic insights
            {data?.updatedAt ? ` · Updated ${new Date(data.updatedAt).toLocaleTimeString()}` : ''}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center rounded-xl bg-t-card border border-t-border p-1">
            {(['7d', '30d', '90d'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                  range === r
                    ? 'bg-[#c9a96e]/15 text-[#c9a96e] border border-[#c9a96e]/30'
                    : 'text-t-muted hover:text-t-primary'
                }`}
              >
                {r.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            onClick={() => setAutoRefresh((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs bg-t-card border border-t-border text-t-secondary hover:text-t-primary hover:border-[#c9a96e]/30 transition-all"
          >
            {autoRefresh ? <Pause size={13} /> : <Play size={13} />}
            {autoRefresh ? 'Pause' : 'Resume'}
          </button>

          <button
            onClick={() => loadData(false)}
            disabled={refreshing}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs bg-[#c9a96e]/15 border border-[#c9a96e]/30 text-[#c9a96e] hover:bg-[#c9a96e]/25 transition-all disabled:opacity-50"
          >
            <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500/15 to-emerald-500/5 border border-emerald-500/25">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-t-muted text-xs uppercase tracking-wider mb-1">Live Users Now</p>
              <p className="text-3xl font-bold text-emerald-400">
                {loading ? '—' : summary.liveUsers.toLocaleString()}
              </p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 flex items-center justify-center">
              <Activity size={17} className="text-emerald-400" />
            </div>
          </div>
          <p className="text-[11px] text-t-muted mt-2">Active in last 2 minutes</p>
        </div>

        <div className="p-5 rounded-2xl bg-gradient-to-br from-[#c9a96e]/20 to-[#c9a96e]/5 border border-[#c9a96e]/25">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-t-muted text-xs uppercase tracking-wider mb-1">Total Website Users</p>
              <p className="text-3xl font-bold text-t-primary">
                {loading ? '—' : summary.totalUsers.toLocaleString()}
              </p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-[#c9a96e]/15 flex items-center justify-center">
              <Users size={17} className="text-[#c9a96e]" />
            </div>
          </div>
          <p className="text-[11px] text-t-muted mt-2">All-time unique visitors</p>
        </div>

        <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-500/15 to-blue-500/5 border border-t-border">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-t-muted text-xs uppercase tracking-wider mb-1">Today&apos;s Visitors</p>
              <p className="text-3xl font-bold text-t-primary">
                {loading ? '—' : summary.todayUsers.toLocaleString()}
              </p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-blue-500/15 flex items-center justify-center">
              <TrendingUp size={17} className="text-blue-400" />
            </div>
          </div>
          <p className="text-[11px] text-blue-400 mt-2">+{summary.newUsersToday} new users today</p>
        </div>

        <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-500/15 to-purple-500/5 border border-t-border">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-t-muted text-xs uppercase tracking-wider mb-1">Total Page Views</p>
              <p className="text-3xl font-bold text-t-primary">
                {loading ? '—' : summary.totalPageViews.toLocaleString()}
              </p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-purple-500/15 flex items-center justify-center">
              <Eye size={17} className="text-purple-400" />
            </div>
          </div>
          <p className="text-[11px] text-purple-400 mt-2">{summary.todayPageViews.toLocaleString()} views today</p>
        </div>
      </div>

      {/* Traffic Trend Chart */}
      <div className="bg-t-card border border-t-border rounded-2xl p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-t-primary font-medium">Users &amp; Page Views Trend</h3>
            <p className="text-xs text-t-muted">Daily unique visitors and page views ({range.toUpperCase()})</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-t-secondary">
              <span className="w-2.5 h-2.5 rounded-full bg-[#c9a96e]" /> Users
            </span>
            <span className="flex items-center gap-1.5 text-t-secondary">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Page Views
            </span>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data?.dailySeries || []} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#c9a96e" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#c9a96e" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#34d399" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="label" stroke="#888" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#888" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#141414',
                  border: '1px solid rgba(201,169,110,0.25)',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
              />
              <Area
                type="monotone"
                dataKey="pageViews"
                name="Page Views"
                stroke="#34d399"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorViews)"
              />
              <Area
                type="monotone"
                dataKey="users"
                name="Unique Users"
                stroke="#c9a96e"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorUsers)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Live Active Visitors + Top Pages */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Live Active Users Feed */}
        <div className="bg-t-card border border-t-border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-t-primary font-medium flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Active Visitors Right Now ({summary.liveUsers})
            </h3>
            <span className="text-[11px] text-t-muted">Auto-updates every 10s</span>
          </div>

          {!data?.activeNow?.length ? (
            <div className="py-10 text-center text-t-muted text-sm">
              No active visitors in the last 2 minutes.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {data.activeNow.map((v) => (
                <div
                  key={v.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-t-surface border border-t-border"
                >
                  <div className="min-w-0">
                    <p className="text-sm text-t-primary font-medium truncate">{v.path}</p>
                    <div className="flex items-center gap-2 text-[11px] text-t-muted mt-0.5">
                      <span className="inline-flex items-center gap-1 capitalize">
                        <DeviceIcon device={v.device} /> {v.device}
                      </span>
                      <span>·</span>
                      <span>{v.browser}</span>
                      <span>·</span>
                      <span>{v.city ? `${v.city}, ${v.country}` : v.country}</span>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                      <Clock size={11} /> {formatSecondsAgo(v.lastSeenAt)}
                    </span>
                    <p className="text-[10px] text-t-muted">{v.pageViews} views</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Pages */}
        <div className="bg-t-card border border-t-border rounded-2xl p-6">
          <h3 className="text-t-primary font-medium mb-4">Top Visited Pages ({range.toUpperCase()})</h3>
          {!data?.topPages?.length ? (
            <div className="py-10 text-center text-t-muted text-sm">
              No page views recorded yet. Visit your website to start collecting live data.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {data.topPages.map((p) => (
                <div
                  key={p.path}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-t-surface border border-t-border"
                >
                  <a
                    href={p.path}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-t-primary hover:text-[#c9a96e] truncate flex items-center gap-1.5 min-w-0"
                  >
                    <span className="truncate">{p.path}</span>
                    <ExternalLink size={12} className="flex-shrink-0 opacity-60" />
                  </a>
                  <div className="flex items-center gap-3 flex-shrink-0 text-xs">
                    <span className="text-t-muted">{p.users} users</span>
                    <span className="px-2 py-0.5 rounded-lg bg-[#c9a96e]/15 text-[#c9a96e] font-medium">
                      {p.views} views
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Devices, Traffic Sources & Countries */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Devices */}
        <div className="bg-t-card border border-t-border rounded-2xl p-6">
          <h3 className="text-t-primary font-medium mb-4">Devices</h3>
          {!data?.devices?.length ? (
            <p className="text-sm text-t-muted">No device data yet.</p>
          ) : (
            <div className="space-y-3">
              {data.devices.map((d) => {
                const pct = Math.round((d.count / totalDevices) * 100);
                return (
                  <div key={d.device}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="flex items-center gap-1.5 text-t-secondary capitalize">
                        <DeviceIcon device={d.device} /> {d.device}
                      </span>
                      <span className="text-t-primary font-medium">
                        {d.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-t-surface overflow-hidden">
                      <div className="h-full rounded-full bg-[#c9a96e]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Traffic Sources */}
        <div className="bg-t-card border border-t-border rounded-2xl p-6">
          <h3 className="text-t-primary font-medium mb-4">Traffic Sources</h3>
          {!data?.topReferrers?.length ? (
            <p className="text-sm text-t-muted">No referrer data yet.</p>
          ) : (
            <div className="space-y-2.5">
              {data.topReferrers.map((r) => (
                <div key={r.referrer} className="flex items-center justify-between text-xs py-1.5 border-b border-t-border/60 last:border-0">
                  <span className="text-t-secondary truncate pr-2">{r.referrer}</span>
                  <span className="text-t-primary font-medium">{r.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Countries */}
        <div className="bg-t-card border border-t-border rounded-2xl p-6">
          <h3 className="text-t-primary font-medium mb-4 flex items-center gap-2">
            <Globe size={15} className="text-[#c9a96e]" /> Top Locations
          </h3>
          {!data?.topCountries?.length ? (
            <p className="text-sm text-t-muted">No location data yet.</p>
          ) : (
            <div className="space-y-2.5">
              {data.topCountries.map((c) => (
                <div key={c.country} className="flex items-center justify-between text-xs py-1.5 border-b border-t-border/60 last:border-0">
                  <span className="text-t-secondary">{c.country}</span>
                  <span className="text-t-primary font-medium">{c.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
