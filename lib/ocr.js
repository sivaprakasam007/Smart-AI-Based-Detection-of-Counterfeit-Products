// lib/ocr.js
import Tesseract from "tesseract.js";

export async function readLabelText(imageDataUrl) {
  const { data } = await Tesseract.recognize(imageDataUrl, "eng");
  return data.text;
}

// crude field extraction — tune these regexes against your actual test photos
export function parseLabelFields(rawText) {
  const batch = rawText.match(/batch\s*[:#]?\s*([A-Z0-9\-]+)/i)?.[1] ?? null;
  const mfg = rawText.match(/mfg\.?\s*(?:date)?\s*[:#]?\s*([\d\/\-]+)/i)?.[1] ?? null;
  const exp = rawText.match(/exp\.?\s*(?:date)?\s*[:#]?\s*([\d\/\-]+)/i)?.[1] ?? null;
  return { rawText, batch, mfg, exp };
}
