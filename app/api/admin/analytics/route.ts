import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { AnalyticsVisitor } from '@/lib/models/AnalyticsVisitor';
import { AnalyticsPageView } from '@/lib/models/AnalyticsPageView';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const rangeParam = req.nextUrl.searchParams.get('range') || '7d';
    const days = rangeParam === '90d' ? 90 : rangeParam === '30d' ? 30 : 7;

    const now = new Date();
    const liveCutoff = new Date(now.getTime() - 2 * 60 * 1000); // Active in last 2 minutes
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const rangeStart = new Date(startOfToday);
    rangeStart.setDate(rangeStart.getDate() - (days - 1));

    const [
      liveUsers,
      totalUsers,
      todayUsers,
      newUsersToday,
      todayPageViews,
      totalPageViews,
      activeNowList,
      dailyAgg,
      topPagesAgg,
      devicesAgg,
      referrersAgg,
      countriesAgg,
    ] = await Promise.all([
      AnalyticsVisitor.countDocuments({ lastSeenAt: { $gte: liveCutoff } }),
      AnalyticsVisitor.countDocuments({}),
      AnalyticsVisitor.countDocuments({ lastSeenAt: { $gte: startOfToday } }),
      AnalyticsVisitor.countDocuments({ firstSeenAt: { $gte: startOfToday } }),
      AnalyticsPageView.countDocuments({ createdAt: { $gte: startOfToday } }),
      AnalyticsPageView.countDocuments({}),
      AnalyticsVisitor.find({ lastSeenAt: { $gte: liveCutoff } })
        .sort({ lastSeenAt: -1 })
        .limit(20)
        .select('visitorId lastPath device browser country city lastSeenAt pageViews')
        .lean(),
      AnalyticsPageView.aggregate([
        { $match: { createdAt: { $gte: rangeStart } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            pageViews: { $sum: 1 },
            visitors: { $addToSet: '$visitorId' },
          },
        },
        {
          $project: {
            _id: 0,
            date: '$_id',
            pageViews: 1,
            users: { $size: '$visitors' },
          },
        },
        { $sort: { date: 1 } },
      ]),
      AnalyticsPageView.aggregate([
        { $match: { createdAt: { $gte: rangeStart } } },
        {
          $group: {
            _id: '$path',
            views: { $sum: 1 },
            visitors: { $addToSet: '$visitorId' },
          },
        },
        {
          $project: {
            _id: 0,
            path: '$_id',
            views: 1,
            users: { $size: '$visitors' },
          },
        },
        { $sort: { views: -1 } },
        { $limit: 10 },
      ]),
      AnalyticsVisitor.aggregate([
        { $group: { _id: '$device', count: { $sum: 1 } } },
        { $project: { _id: 0, device: '$_id', count: 1 } },
        { $sort: { count: -1 } },
      ]),
      AnalyticsVisitor.aggregate([
        { $group: { _id: '$referrer', count: { $sum: 1 } } },
        { $project: { _id: 0, referrer: '$_id', count: 1 } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
      AnalyticsVisitor.aggregate([
        { $group: { _id: '$country', count: { $sum: 1 } } },
        { $project: { _id: 0, country: '$_id', count: 1 } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
    ]);

    // Fill missing days in dailySeries so the chart is always continuous
    const dailyMap = new Map<string, { users: number; pageViews: number }>();
    for (const item of dailyAgg) {
      dailyMap.set(item.date, { users: item.users, pageViews: item.pageViews });
    }

    const dailySeries: Array<{ date: string; label: string; users: number; pageViews: number }> = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(rangeStart);
      d.setDate(rangeStart.getDate() + i);
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const stats = dailyMap.get(iso) || { users: 0, pageViews: 0 };
      dailySeries.push({ date: iso, label, users: stats.users, pageViews: stats.pageViews });
    }

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          liveUsers,
          totalUsers,
          todayUsers,
          newUsersToday,
          todayPageViews,
          totalPageViews,
        },
        activeNow: activeNowList.map((v) => ({
          id: String(v.visitorId).slice(0, 8),
          path: v.lastPath || '/',
          device: v.device || 'desktop',
          browser: v.browser || 'Other',
          country: v.country || 'Unknown',
          city: v.city || '',
          lastSeenAt: v.lastSeenAt,
          pageViews: v.pageViews || 1,
        })),
        dailySeries,
        topPages: topPagesAgg,
        devices: devicesAgg,
        topReferrers: referrersAgg,
        topCountries: countriesAgg,
        updatedAt: now.toISOString(),
      },
    });
  } catch (error) {
    console.error('Admin analytics error:', error);
    return NextResponse.json({ success: false, message: 'Failed to load analytics' }, { status: 500 });
  }
}
