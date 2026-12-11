import Decimal from 'decimal.js';

/**
 * Transforms real API responses into Recharts-friendly data structures
 * without inventing or fabricating historical values.
 */
export const analyticsService = {
  buildEventRevenueChartData(revenueEvents = []) {
    return revenueEvents.map((ev) => ({
      name: ev.name.length > 18 ? `${ev.name.slice(0, 18)}…` : ev.name,
      fullName: ev.name,
      eventCode: ev.eventCode,
      revenue: new Decimal(ev.revenue || '0').toNumber(),
      ticketsSold: Number(ev.ticketsSold || 0),
    }));
  },

  buildBookingStatusChartData(stats) {
    if (!stats) return [];
    return [
      { name: 'CONFIRMED', value: Number(stats.confirmedBookings || 0), color: '#10B981' },
      { name: 'CANCELLED', value: Number(stats.cancelledBookings || 0), color: '#F43F5E' },
    ];
  },

  buildCategoryDistribution(events = []) {
    const map = new Map();
    for (const ev of events) {
      const key = ev.category || 'Other';
      map.set(key, (map.get(key) || 0) + 1);
    }
    return Array.from(map.entries()).map(([category, count]) => ({
      category,
      count,
    }));
  },
};
