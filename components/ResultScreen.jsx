const VERDICTS = {
  genuine: {
    tone: "good",
    title: "Genuine product",
    sub: "This product matches official records and is safe to use.",
    seal: "✓",
  },
  suspicious: {
    tone: "warn",
    title: "Suspicious product",
    sub: "Some details don't fully match. Proceed with caution.",
    seal: "!",
  },
  fake: {
    tone: "bad",
    title: "Unverified product",
    sub: "This code does not match manufacturer records. Do not use.",
    seal: "✕",
  },
};

// `result` shape (produced by AnalyzingScreen):
// { verdict: 'genuine' | 'suspicious' | 'fake', score: 0-100,
//   productName, manufacturer, productImage, quantity, categories,
//   batch, mfgDate, expDate, codeValue, codeFormat, statusReason }
export default function ResultScreen({ result, onScanAnother }) {
  const v = VERDICTS[result.verdict];

  return (
    <div className="screen">
      <p className="eyebrow">Step 4 of 4 — result</p>

      <div className={`verdict-seal ${v.tone}`}>{v.seal}</div>
      <h2 className="verdict-title">{v.title}</h2>
      <p className="verdict-sub">
        {v.sub} <span style={{ color: "var(--paper)" }}>· {result.score}% confidence</span>
      </p>

      {result.statusReason && (
        <p
          className="lede"
          style={{ marginTop: -16, marginBottom: 20, fontSize: 13 }}
        >
          {result.statusReason}
        </p>
      )}

      {result.productImage && (
        <div
          className="viewfinder"
          style={{ aspectRatio: "1 / 1", maxWidth: 160, margin: "0 auto 20px" }}
        >
          <img src={result.productImage} alt={result.productName} />
        </div>
      )}

      <div className="detail-card">
        <div className="detail-row">
          <span className="detail-label">Product</span>
          <span className="detail-value">{result.productName}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Manufacturer</span>
          <span className="detail-value">{result.manufacturer}</span>
        </div>
        {result.quantity && (
          <div className="detail-row">
            <span className="detail-label">Quantity</span>
            <span className="detail-value">{result.quantity}</span>
          </div>
        )}
        <div className="detail-row">
          <span className="detail-label">Code</span>
          <span className="detail-value">{result.codeValue}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Format</span>
          <span className="detail-value">{result.codeFormat}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Batch no.</span>
          <span className="detail-value">{result.batch}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Mfg / Exp</span>
          <span className="detail-value">{result.mfgDate} → {result.expDate}</span>
        </div>
      </div>

      <div className="result-actions">
        <button className="primary-btn" onClick={onScanAnother}>
          Scan another product
        </button>
        <button className="ghost-btn">Report this result</button>
      </div>
    </div>
  );
}
