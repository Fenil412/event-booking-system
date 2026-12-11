import Decimal from 'decimal.js';

/**
 * Transforms real API responses into chart-ready data structures
 * using fixed-precision Decimal math without fabricating historical points.
 */
export const analyticsService = {
  buildEventRevenueChartData(revenueEvents = []) {
    return revenueEvents.map((ev) => ({
      name: ev.name.length > 18 ? `${ev.name.slice(0, 18)}…` : ev.name,
      fullName: ev.name,
      eventCode: ev.eventCode,
      category: ev.category,
      venue: ev.venue,
      revenue: new Decimal(ev.revenue || '0').toNumber(),
      revenueFixed: new Decimal(ev.revenue || '0').toFixed(2),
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

  buildCategoryAnalytics(revenueEvents = []) {
    const byCategory = new Map();
    let maxCategoryRevenue = new Decimal('0');

    for (const ev of revenueEvents) {
      const cat = ev.category || 'Other';
      if (!byCategory.has(cat)) {
        byCategory.set(cat, {
          category: cat,
          revenueDecimal: new Decimal('0'),
          ticketsSold: 0,
          eventsCount: 0,
          totalSeats: 0,
          availableSeats: 0,
        });
      }
      const bucket = byCategory.get(cat);
      bucket.revenueDecimal = bucket.revenueDecimal.add(new Decimal(ev.revenue || '0'));
      bucket.ticketsSold += Number(ev.ticketsSold || 0);
      bucket.eventsCount += 1;
      bucket.totalSeats += Number(ev.totalSeats || 0);
      bucket.availableSeats += Number(ev.availableSeats || 0);
    }

    for (const bucket of byCategory.values()) {
      if (bucket.revenueDecimal.gt(maxCategoryRevenue)) {
        maxCategoryRevenue = bucket.revenueDecimal;
      }
    }

    return Array.from(byCategory.values())
      .map((b) => {
        const booked = Math.max(0, b.totalSeats - b.availableSeats);
        const occupancyPct = b.totalSeats > 0 ? Math.round((booked / b.totalSeats) * 100) : 0;
        const revenueScore = maxCategoryRevenue.gt(0)
          ? Math.round(b.revenueDecimal.div(maxCategoryRevenue).mul(100).toNumber())
          : 0;
        return {
          category: b.category,
          revenue: b.revenueDecimal.toNumber(),
          revenueFixed: b.revenueDecimal.toFixed(2),
          ticketsSold: b.ticketsSold,
          eventsCount: b.eventsCount,
          occupancyPct,
          revenueScore,
        };
      })
      .sort((a, b) => b.revenue - a.revenue);
  },

  buildPriceDemandScatterData(revenueEvents = []) {
    return revenueEvents.map((ev) => {
      const totalSeats = Number(ev.totalSeats || 0);
      const bookedSeats = Math.max(0, totalSeats - Number(ev.availableSeats || 0));
      const fillPct = totalSeats > 0 ? Math.round((bookedSeats / totalSeats) * 100) : 0;
      return {
        name: ev.name,
        category: ev.category,
        ticketPrice: new Decimal(ev.ticketPrice || '0').toNumber(),
        ticketsSold: Number(ev.ticketsSold || 0),
        revenue: new Decimal(ev.revenue || '0').toNumber(),
        fillPct,
      };
    });
  },

  buildTreemapData(revenueEvents = []) {
    const categories = analyticsService.buildCategoryAnalytics(revenueEvents);
    return categories
      .filter((c) => c.revenue > 0)
      .map((c) => ({
        name: c.category,
        size: c.revenue,
        ticketsSold: c.ticketsSold,
        eventsCount: c.eventsCount,
      }));
  },
};
