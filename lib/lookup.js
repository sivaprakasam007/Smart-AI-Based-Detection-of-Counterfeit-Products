// lib/lookup.js
// Verifies a decoded barcode/QR value against a real online product database.
//
// Default provider: Open Food Facts (free, public, no API key required).
// It covers food, drinks, cosmetics & some household products worldwide.
// Swap `lookupProduct` below for a different provider/API if you need
// broader coverage (e.g. UPCitemdb, a national GS1 registry, your own
// backend, etc.) — the rest of the app only depends on the return shape.

const PRODUCT_BARCODE = /^\d{6,14}$/; // EAN-8/13, UPC-A/E, GTIN-14 etc.

/**
 * @param {{ value: string, format: string } | null} code
 * @returns {Promise<VerificationResult>}
 */
export async function verifyCodeOnline(code) {
  if (!code || !code.value) {
    return { status: "unverified", reason: "no-code" };
  }

  const { value, format } = code;

  // QR codes often encode URLs/text rather than a product barcode number.
  // Only numeric GTIN-style codes can be checked against a product DB.
  if (!PRODUCT_BARCODE.test(value)) {
    return { status: "unverified", reason: "not-a-product-barcode", rawValue: value, format };
  }

  try {
    const product = await lookupProduct(value);
    if (!product) {
      return { status: "not-found", reason: "no-match", rawValue: value, format };
    }
    return { status: "verified", rawValue: value, format, product };
  } catch (err) {
    console.error("Online verification failed:", err);
    return { status: "unverified", reason: "network-error", rawValue: value, format };
  }
}

async function lookupProduct(barcode) {
  const res = await fetch(
    `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json`
  );
  if (!res.ok) throw new Error(`Lookup request failed (${res.status})`);

  const data = await res.json();
  if (data.status !== 1 || !data.product) return null;

  const p = data.product;
  return {
    name: p.product_name || p.generic_name || "Unnamed product",
    brand: p.brands || "Unknown brand",
    image: p.image_front_url || p.image_url || null,
    quantity: p.quantity || null,
    categories: p.categories || null,
    countries: p.countries || null,
  };
}

/**
 * @typedef {Object} VerificationResult
 * @property {"verified"|"not-found"|"unverified"} status
 * @property {string} [reason]
 * @property {string} [rawValue]
 * @property {string} [format]
 * @property {{name:string,brand:string,image:string|null,quantity:string|null,categories:string|null,countries:string|null}} [product]
 */
