// Sends an event to Google Analytics 4 (gtag is set up in index.html). Never pass personal details.
export const track = (event, params = {}) => window.gtag?.('event', event, params);
