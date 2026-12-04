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
  // Live Stripe Payment Links (NEWGOD verified live account):
  stripePaymentLinks: {
    ai_model1_normal: 'https://buy.stripe.com/dRm28rex1djh4mlewH04801',
    ai_model2_crazy: 'https://buy.stripe.com/3cI14nex1enl6ut60b04802',
    ai_model3_god: 'https://buy.stripe.com/bJe7sLagL3IH1a91JV04803',
    ai_model4_apex: 'https://buy.stripe.com/8x25kD3Sncfd8CB2NZ04804'
  }
};
