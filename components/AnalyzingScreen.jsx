import { useEffect, useState } from "react";
import { readCode } from "../lib/barcode.js";
import { readLabelText, parseLabelFields } from "../lib/ocr.js";
import { verifyCodeOnline } from "../lib/lookup.js";

const STEPS = [
  { key: "code", label: "Reading QR / barcode" },
  { key: "ocr", label: "Extracting label text (OCR)" },
  { key: "verify", label: "Verifying online" },
  { key: "score", label: "Computing verdict" },
];

export default function AnalyzingScreen({ capturedImage, onDone }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      const code = await readCode(capturedImage);
      if (cancelled) return;
      setActiveIndex(1);

      let fields = { batch: null, mfg: null, exp: null };
      try {
        const rawText = await readLabelText(capturedImage);
        fields = parseLabelFields(rawText);
      } catch (err) {
        console.error("OCR failed:", err);
      }
      if (cancelled) return;
      setActiveIndex(2);

      const verification = await verifyCodeOnline(code);
      if (cancelled) return;
      setActiveIndex(3);

      const result = buildResult(code, verification, fields);
      setTimeout(() => onDone(result), 400);
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [capturedImage]);

  return (
    <div className="screen">
      <p className="eyebrow">Step 3 of 4</p>
      <h1 style={{ fontSize: 22 }}>Analyzing product</h1>
      <p className="lede" style={{ marginBottom: 16 }}>
        Running your capture through the verification pipeline.
      </p>
      <div className="viewfinder" style={{ aspectRatio: "3 / 2", marginBottom: 24 }}>
        {capturedImage && <img src={capturedImage} alt="Product being analyzed" />}
      </div>
      <div className="pipeline">
        {STEPS.map((step, i) => {
          const state = i < activeIndex ? "done" : i === activeIndex ? "active" : "";
          return (
            <div key={step.key} className={`pipeline-step ${state}`}>
              <span className="step-dot" />
              {step.label}
              {state === "done" && <span style={{ marginLeft: "auto" }}>✓</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Turns a decoded code + online verification result into the shape
// ResultScreen expects.
function buildResult(code, verification, fields) {
  const base = {
    batch: fields.batch ?? "not found",
    mfgDate: fields.mfg ?? "—",
    expDate: fields.exp ?? "—",
    codeValue: code?.value ?? "not detected",
    codeFormat: code?.format ?? "—",
  };

  if (!code) {
    return {
      ...base,
      verdict: "fake",
      score: 0,
      productName: "No code detected",
      manufacturer: "—",
      productImage: null,
      statusReason:
        "We couldn't find a QR code or barcode in this image. Retake or upload a clearer photo with the code centered and in focus.",
    };
  }

  if (verification.status === "verified") {
    return {
      ...base,
      verdict: "genuine",
      score: 95,
      productName: verification.product.name,
      manufacturer: verification.product.brand,
      productImage: verification.product.image,
      quantity: verification.product.quantity,
      categories: verification.product.categories,
      statusReason: "This code matched a verified product record online.",
    };
  }

  if (verification.status === "not-found") {
    return {
      ...base,
      verdict: "fake",
      score: 10,
      productName: "Unverified product",
      manufacturer: "No match in online database",
      productImage: null,
      statusReason:
        "This code does not match any product in the online database. It may be counterfeit, mislabeled, or not yet registered — treat with caution.",
    };
  }

  // status === "unverified": not a product-style code, or lookup failed
  const isNotProductCode = verification.reason === "not-a-product-barcode";
  return {
    ...base,
    verdict: "suspicious",
    score: 40,
    productName: isNotProductCode ? "QR code (not a product barcode)" : "Unverified product",
    manufacturer: "Could not verify online",
    productImage: null,
    statusReason: isNotProductCode
      ? "This QR code doesn't look like a standard product barcode, so it can't be checked against the product database."
      : "We couldn't reach the verification service. Check your connection and try again.",
  };
}
