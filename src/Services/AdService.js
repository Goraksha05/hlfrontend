// Services/AdService.js
// Thin API wrapper for the ads system.
// All endpoints mirror adsRoutes.js exactly.

const BACKEND_BASE = process.env.REACT_APP_API_URL;
const API_BASE = `${BACKEND_BASE}/api`;
const getToken = () => localStorage.getItem('token');

const authHeaders = () => ({
  'Content-Type': 'application/json',
  ...(getToken() ? { 'auth-token': getToken() } : {}),
});

// ── Helpers ────────────────────────────────────────────────────────────────────
const post = async (path, body) => {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(body),
  });
  return res.json();
};

const get = async (path) => {
  const res = await fetch(`${API_BASE}${path}`, { headers: authHeaders() });
  return res.json();
};

const patch = async (path, body) => {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify(body),
  });
  return res.json();
};

// ── Advertiser ─────────────────────────────────────────────────────────────────

/** Create a new ad campaign */
export const createCampaign = (data) => post('/ads/campaign', data);

/** Add a creative to a campaign */
export const addCreative = (data) => post('/ads/creative', data);

/** Set targeting for a campaign */
export const setTargeting = (data) => post('/ads/targeting', data);

/** List caller's own campaigns */
export const getMyCampaigns = (params = '') => get(`/ads/my-campaigns${params}`);

/** Get analytics for a specific campaign */
export const getCampaignAnalytics = (id) => get(`/ads/campaign/${id}/analytics`);

// ── Ad Serving ────────────────────────────────────────────────────────────────

/** Fetch personalised ads for the current user */
export const getFeedAds = (limit = 3) => get(`/ads/feed?limit=${limit}`);

// ── Tracking (fire-and-forget, no await needed) ───────────────────────────────

/** Track an ad impression */
export const trackImpression = (adId) => {
  fetch(`${API_BASE}/ads/impression`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ad_id: adId }),
  }).catch(() => {}); // silent — never block render
};

/** Track an ad click */
export const trackClick = (adId) => {
  fetch(`${API_BASE}/ads/click`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ad_id: adId }),
  }).catch(() => {});
};

// ── Admin ──────────────────────────────────────────────────────────────────────

/** List all campaigns (admin) */
export const adminListCampaigns = (params = '') => get(`/ads/admin/all${params}`);

/** Update campaign status (admin) */
export const adminUpdateStatus = (id, body) =>
  patch(`/ads/admin/campaign/${id}/status`, body);

const AdService = {
  createCampaign,
  addCreative,
  setTargeting,
  getMyCampaigns,
  getCampaignAnalytics,
  getFeedAds,
  trackImpression,
  trackClick,
  adminListCampaigns,
  adminUpdateStatus,
};

export default AdService;