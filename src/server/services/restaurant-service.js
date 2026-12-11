const { logger } = require('../logger');

const parseRestaurantHours = () => {
  if (!process.env.RESTAURANT_HOURS) {
    return {};
  }

  try {
    return JSON.parse(process.env.RESTAURANT_HOURS);
  } catch (error) {
    logger.warn({ err: error }, 'Failed to parse RESTAURANT_HOURS; falling back to empty object');
    return {};
  }
};

const defaultRestaurantInfo = {
  name: process.env.RESTAURANT_NAME || 'Chiron Restaurant',
  address: process.env.RESTAURANT_ADDRESS || '123 Example Street',
  phone: process.env.RESTAURANT_PHONE || '+1-000-000-0000',
  email: process.env.RESTAURANT_EMAIL || 'info@example.com',
  cuisine: (process.env.RESTAURANT_CUISINE || 'Modern American').split(',').map((item) => item.trim()),
  description:
    process.env.RESTAURANT_DESCRIPTION || 'A welcoming space offering an elevated dining experience driven by Chiron AI.',
  priceRange: process.env.RESTAURANT_PRICE_RANGE || '$$-$$$',
  hours: parseRestaurantHours(),
};

async function getPrimaryRestaurant() {
  // TODO: replace with a real database lookup when the restaurant table is available
  return {
    restaurant: defaultRestaurantInfo,
    source: 'config',
  };
}

module.exports = {
  defaultRestaurantInfo,
  getPrimaryRestaurant,
};
