
const NodeCache = require("node-cache");

// Default cache duration: 1 hour
const cache = new NodeCache({
  stdTTL: 3600,
  checkperiod: 600,
  useClones: true
});

// Get cached data
const getCache = (key) => {
  return cache.get(key);
};

// Store data in cache
const setCache = (key, value, ttl = 3600) => {
  cache.set(key, value, ttl);
};

// Check whether a key exists
const hasCache = (key) => {
  return cache.has(key);
};

// Delete a cached item
const deleteCache = (key) => {
  cache.del(key);
};

// Clear all cached data
const clearCache = () => {
  cache.flushAll();
};

module.exports = {
  getCache,
  setCache,
  hasCache,
  deleteCache,
  clearCache
};
