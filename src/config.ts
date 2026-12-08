// Owner-filled settings. Nothing here is a real account ID until Wendy fills it in.
export const CONFIG = {
  /** Public URL used in share links and the share card. */
  siteUrl: 'https://round-nine-game.vercel.app',

  /** PayPal tip link, e.g. https://www.paypal.com/paypalme/<handle>. Hidden while it contains YOUR_HANDLE. */
  paypalUrl: 'https://www.paypal.com/paypalme/YOUR_HANDLE',

  /** Google AdSense publisher ID and slot. While either is empty, no ad slot renders and no AdSense script loads. */
  adsenseClient: '', // ca-pub-XXXXXXXXXXXXXXXX
  adsenseSlot: '', // 1234567890

  /** Links back to the skits. Empty links are hidden. */
  channels: {
    x: '',
    xiaohongshu: '',
    youtube: '',
  },

  /** Turn on after enabling Web Analytics for the project in the Vercel dashboard. */
  vercelAnalytics: false,
};

export const isSet = (v: string) => v.length > 0 && !/YOUR_|X{6,}/.test(v);
