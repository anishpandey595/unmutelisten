/**
 * Unmute — Site Configuration
 * --------------------------------------------------------------------------
 * Edit ONLY the 5 values below to customize contact email, booking calendar,
 * social link, and anonymous feedback form across the entire site.
 * Leave INSTAGRAM_URL or FEEDBACK_FORM_URL as "" to hide those footer links.
 */
const BRAND_EMAIL = "unmutelisten@gmail.com";
const CAL_EMBED_URL = "https://cal.com/YOUR-USERNAME/40min?embed=true";
const CAL_DIRECT_URL = "https://cal.com/YOUR-USERNAME/40min";
const INSTAGRAM_URL = "https://instagram.com/YOUR-USERNAME";
const FEEDBACK_FORM_URL = "https://docs.google.com/forms/d/e/YOUR_FEEDBACK_FORM_ID/viewform";

window.UNMUTE_CONFIG = Object.freeze({
  BRAND_EMAIL,
  CAL_EMBED_URL,
  CAL_DIRECT_URL,
  INSTAGRAM_URL,
  FEEDBACK_FORM_URL,
});
