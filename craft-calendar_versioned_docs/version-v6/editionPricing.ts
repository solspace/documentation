export const calendarPurchaseUrl = 'https://plugins.craftcms.com/calendar';

export const calendarEditionPricing = {
  Lite: {
    name: 'Lite',
    description: 'For publishing event schedules',
    price: '$99',
    term: 'one-time',
    renewal: '$49/year after the first year (optional)',
  },
  Pro: {
    name: 'Pro',
    description: 'For recurring events and resource bookings',
    price: '$199',
    term: 'one-time',
    renewal: '$99/year after the first year (optional)',
  },
} as const;
