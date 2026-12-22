// Public settings for the separate hosted site. Never put secrets here.
// Only videos intentionally published to the public media bucket.
export const hostedVideos=['idonwanna.mp4','snow in april mv.mp4']

export default {
  measurementId: process.env.GA_MEASUREMENT_ID || '',
  apiBase: process.env.LUKA_API_BASE || 'https://luka-api-production.up.railway.app/api',
  guestbook: true,
  railwayToasts: true, // false keeps this site's own messages
  mediaBase: process.env.MEDIA_BASE_URL || ''
}
