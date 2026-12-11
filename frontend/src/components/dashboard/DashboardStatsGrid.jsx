import { motion } from 'framer-motion';
import { StatCard } from '@/components/common/EmptyState.jsx';

export function DashboardStatsGrid({ items = [] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item, idx) => (
        <motion.div
          key={item.title}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: idx * 0.05 }}
        >
          <StatCard
            title={item.title}
            value={item.value}
            subtitle={item.subtitle}
            icon={item.icon}
            accent={item.accent || 'indigo'}
          />
        </motion.div>
      ))}
    </div>
  );
}

export default DashboardStatsGrid;
