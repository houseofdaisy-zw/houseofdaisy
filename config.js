// Admin-editable settings. Use the SAME Supabase project as the website.
export const CONFIG = {
  SUPABASE_URL: "https://c--d40c648a-f845-44af-b433-315b6c25cf31-prod.lovable.cloud",          // https://xxxx.supabase.co
  SUPABASE_ANON_KEY: "sb_publishable_WsUvklVk7OzAA6EDYFubTg_1M-xHEo7",     // public anon key only (never the service key)
  WEBSITE_URL: "https://houseofdaisy.lovable.app",   // <- set the official URL
  WHATSAPP: "https://wa.me/8619700981131",
  WECHAT_ID: "daisy_chenge", INSTAGRAM: "https://www.instagram.com/houseofdaisy.zw", FACEBOOK: "https://www.facebook.com/share/1FSA8dydvg/",
  AI_ENDPOINT: "",   // optional: e.g. "/functions/v1/your-daisy-ai-function". Empty = built-in Daisy assistant using your live database
  IMAGE_BUCKET: "product-images",   // storage bucket used when image values are file paths, not full links
  STORAGE_BUCKET: "sourcing",                    // set to your existing upload bucket name
  PAYMENT_NOTE: "Pay cash at the House of Daisy shop, Harare CBD. Your order stays AWAITING CASH PAYMENT until an administrator confirms it."
};
