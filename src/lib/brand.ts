import defaultBrandLogo from "@/assets/vb.png";

export const BRAND_NAME = process.env.NEXT_PUBLIC_BRAND_NAME || "Virtual Blue";
export const BRAND_TAGLINE = process.env.NEXT_PUBLIC_BRAND_TAGLINE || "Fleet Operations";
export const BRAND_LOGO_URL = process.env.NEXT_PUBLIC_BRAND_LOGO || (typeof defaultBrandLogo === "string" ? defaultBrandLogo : defaultBrandLogo.src);
