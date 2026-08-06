export default function WelcomeScreen({ onStart }) {
  return (
    <div className="screen">
      <p className="eyebrow">Verifai</p>
      <h1>Scan before you buy.<br />Trust every purchase.</h1>
      <p className="lede">
        Point your camera at a product's QR code or barcode — or upload a
        photo — and Verifai checks it against an online product database in
        seconds. No account needed.
      </p>

      <div className="detail-card">
        <div className="detail-row">
          <span className="detail-label">QR + barcode read</span>
          <span className="detail-value">on-device</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Camera or upload</span>
          <span className="detail-value">your choice</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Database cross-check</span>
          <span className="detail-value">online, real-time</span>
        </div>
      </div>

      <div style={{ marginTop: "auto", paddingTop: 24 }}>
        <button className="primary-btn" style={{ width: "100%" }} onClick={onStart}>
          Scan a product
        </button>
      </div>
    </div>
  );
}
