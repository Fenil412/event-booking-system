import { disconnectDatabase, getPool } from '../src/config/database.js';
import logger from '../src/config/logger.js';

const CONSTRAINTS_SQL = [
  `ALTER TABLE "events" DROP CONSTRAINT IF EXISTS "events_ticket_price_non_negative", ADD CONSTRAINT "events_ticket_price_non_negative" CHECK ("ticket_price" >= 0);`,
  `ALTER TABLE "events" DROP CONSTRAINT IF EXISTS "events_total_seats_non_negative", ADD CONSTRAINT "events_total_seats_non_negative" CHECK ("total_seats" >= 0);`,
  `ALTER TABLE "events" DROP CONSTRAINT IF EXISTS "events_available_seats_non_negative", ADD CONSTRAINT "events_available_seats_non_negative" CHECK ("available_seats" >= 0);`,
  `ALTER TABLE "events" DROP CONSTRAINT IF EXISTS "events_available_lte_total_seats", ADD CONSTRAINT "events_available_lte_total_seats" CHECK ("available_seats" <= "total_seats");`,
  `ALTER TABLE "bookings" DROP CONSTRAINT IF EXISTS "bookings_tickets_positive", ADD CONSTRAINT "bookings_tickets_positive" CHECK ("tickets" >= 1);`,
  `ALTER TABLE "bookings" DROP CONSTRAINT IF EXISTS "bookings_unit_price_non_negative", ADD CONSTRAINT "bookings_unit_price_non_negative" CHECK ("unit_price" >= 0);`,
  `ALTER TABLE "bookings" DROP CONSTRAINT IF EXISTS "bookings_total_price_non_negative", ADD CONSTRAINT "bookings_total_price_non_negative" CHECK ("total_price" >= 0);`,
  `ALTER TABLE "bookings" DROP CONSTRAINT IF EXISTS "bookings_status_cancelled_at_consistent", ADD CONSTRAINT "bookings_status_cancelled_at_consistent" CHECK (("status" = 'CONFIRMED' AND "cancelled_at" IS NULL) OR ("status" = 'CANCELLED' AND "cancelled_at" IS NOT NULL));`,
];

async function applyConstraints() {
  const pool = getPool();

  try {
    for (const statement of CONSTRAINTS_SQL) {
      await pool.query(statement);
    }
    logger.info({ count: CONSTRAINTS_SQL.length }, 'Applied PostgreSQL CHECK constraints');
  } finally {
    await disconnectDatabase();
  }
}

applyConstraints().catch((error) => {
  logger.error({ err: error }, 'Failed to apply PostgreSQL CHECK constraints');
  process.exit(1);
});
