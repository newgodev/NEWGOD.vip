/* ============================================================================
   GTA NEON CITY — Payment & Checkout Configuration (Gumroad + Stripe)
   Fill in your live Gumroad product URLs below whenever ready; Stripe backend
   URL can be connected later without changing any HTML.
   Zero secrets stored here (public checkout URLs only).
   ============================================================================ */
window.NEON_PAYMENT_CONFIG = {
  currency: 'USD',
  refundPolicy: 'ALL_SALES_FINAL_NO_REFUNDS',
  // Optional: set your live V5 Stripe backend origin later (e.g. 'https://api.newgod.vip')
  stripeBackendBaseUrl: '',
  // Fill in each Gumroad product URL when your Gumroad listings are live:
  // Example: 'https://yourhandle.gumroad.com/l/neon-normal-ai'
  gumroadUrls: {
    ai_model1_normal: '',
    ai_model2_crazy: '',
    ai_model3_god: '',
    ai_model4_apex: ''
  },
  // Optional direct Stripe Payment Links (alternative to backend Checkout):
  stripePaymentLinks: {
    ai_model1_normal: '',
    ai_model2_crazy: '',
    ai_model3_god: '',
    ai_model4_apex: ''
  }
};
