// lib/barcode.js
// Reads QR codes AND linear product barcodes (EAN-13, EAN-8, UPC-A, UPC-E,
// Code128, Code39, ITF...) from a captured/uploaded image.
import { BrowserMultiFormatReader, NotFoundException } from "@zxing/library";

const reader = new BrowserMultiFormatReader();

/**
 * @param {string} imageDataUrl
 * @returns {Promise<{ value: string, format: string } | null>}
 */
export async function readCode(imageDataUrl) {
  try {
    const img = await loadImage(imageDataUrl);
    const result = await reader.decodeFromImageElement(img);
    return {
      value: result.getText(),
      format: String(result.getBarcodeFormat()),
    };
  } catch (err) {
    if (err instanceof NotFoundException) {
      // No code found in the image — not a real error.
      return null;
    }
    console.error("Barcode/QR decode error:", err);
    return null;
  }
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load image for decoding"));
    img.src = src;
  });
}
