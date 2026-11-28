/**
 * Unmute — Site Configuration
 * --------------------------------------------------------------------------
 * Edit ONLY the 5 values below to customize contact email, booking calendar,
 * social link, and anonymous feedback form across the entire site.
 * Leave INSTAGRAM_URL or FEEDBACK_FORM_URL as "" to hide those footer links.
 */
const BRAND_EMAIL = "unmutelisten@gmail.com";
const CAL_EMBED_URL = "https://docs.google.com/forms/d/e/1FAIpQLSe2L8vjukmUv-ISy9W7pdkL_1uL3bzJ7gXXgLKAKhGTIEGrhA/viewform?embedded=true";
const CAL_DIRECT_URL = "https://docs.google.com/forms/d/e/1FAIpQLSe2L8vjukmUv-ISy9W7pdkL_1uL3bzJ7gXXgLKAKhGTIEGrhA/viewform";
const INSTAGRAM_URL = "";
const FEEDBACK_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSfqc8dCyBsubI9vXT1yBfEwLvvDSWRG_gksq20hYjnyat4IcQ/viewform";

window.UNMUTE_CONFIG = Object.freeze({
  BRAND_EMAIL,
  CAL_EMBED_URL,
  CAL_DIRECT_URL,
  INSTAGRAM_URL,
  FEEDBACK_FORM_URL,
});
