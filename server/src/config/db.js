// ==============================================
// Database Connection — PostgreSQL / In-Memory
// ==============================================

const ENV = require('./env');
const { createLogger } = require('../../../shared/utils/logger');
const log = createLogger('DB');

// ── In-Memory Store (development fallback) ─────────────────────
const inMemoryStore = {
  shipments: [],
  vehicles: [],
  warehouses: [],
  routes: [],
};

/**
 * Get a reference to the data store.
 * In development (USE_IN_MEMORY_DB=true), returns the in-memory store.
 * In production, this would return a pg Pool connection.
 */
function getStore() {
  if (ENV.USE_IN_MEMORY_DB) {
    return inMemoryStore;
  }

  // Production: would initialize pg Pool here
  log.warn('PostgreSQL connection not configured — falling back to in-memory store');
  return inMemoryStore;
}

/**
 * Seed the in-memory store with mock data.
 */
function seedStore(store) {
  const shipments = require('../../../data/mock/shipments.json');
  const vehicles = require('../../../data/mock/vehicles.json');
  const warehouses = require('../../../data/mock/warehouses.json');

  store.shipments = JSON.parse(JSON.stringify(shipments));
  store.vehicles = JSON.parse(JSON.stringify(vehicles));
  store.warehouses = JSON.parse(JSON.stringify(warehouses));

  log.info(`Seeded store: ${store.shipments.length} shipments, ${store.vehicles.length} vehicles, ${store.warehouses.length} warehouses`);
}

module.exports = { getStore, seedStore };
