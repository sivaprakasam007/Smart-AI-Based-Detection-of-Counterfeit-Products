import { useCallback, useRef, useState } from "react";
import Webcam from "react-webcam";

const videoConstraints = {
  facingMode: { ideal: "environment" }, // rear camera on phones
};

export default function ScanScreen({ onCaptured, onBack }) {
  const webcamRef = useRef(null);
  const fileInputRef = useRef(null);
  const [cameraError, setCameraError] = useState(null);
  const [uploadError, setUploadError] = useState(null);
  const [captured, setCaptured] = useState(null); // data URL preview before confirming

  const handleCapture = useCallback(() => {
    if (!webcamRef.current) return;
    const shot = webcamRef.current.getScreenshot();
    if (shot) setCaptured(shot);
  }, []);

  const openFilePicker = () => fileInputRef.current?.click();

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file later
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setUploadError("Please choose an image file (JPG, PNG, etc).");
      return;
    }

    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => setCaptured(reader.result);
    reader.onerror = () => setUploadError("Couldn't read that file — try another image.");
    reader.readAsDataURL(file);
  };

  const confirm = () => {
    if (captured) onCaptured(captured);
  };

  const retake = () => setCaptured(null);

  return (
    <div className="screen">
      <p className="eyebrow">Step 2 of 4</p>
      <h1 style={{ fontSize: 22 }}>
        {captured ? "Review capture" : "Scan the product"}
      </h1>
      <p className="lede" style={{ marginBottom: 16 }}>
        {captured
          ? "Make sure the QR code / barcode and label text are clear and unobstructed."
          : "Center the QR code or barcode inside the frame and capture, or upload a photo instead."}
      </p>

      <div className="viewfinder">
        {!captured ? (
          <>
            {cameraError ? (
              <div
                style={{
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--paper-dim)",
                  fontFamily: "var(--font-mono)",
                  fontSize: 12,
                  textAlign: "center",
                  padding: 24,
                }}
              >
                Camera unavailable — check browser permissions, or upload a photo below.
              </div>
            ) : (
              <Webcam
                ref={webcamRef}
                audio={false}
                screenshotFormat="image/jpeg"
                videoConstraints={videoConstraints}
                onUserMediaError={() => setCameraError(true)}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            )}
            <div className="reticle">
              <span className="corner tl" />
              <span className="corner tr" />
              <span className="corner bl" />
              <span className="corner br" />
            </div>
            <div className="scanline" />
            <div className="viewfinder-hint">align QR code / barcode in frame</div>
          </>
        ) : (
          <img src={captured} alt="Captured product" />
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        style={{ display: "none" }}
      />

      {!captured ? (
        <>
          <div className="capture-row">
            <button className="icon-btn" onClick={onBack} aria-label="Go back">
              back
            </button>
            <button
              className="shutter-btn"
              onClick={handleCapture}
              disabled={!!cameraError}
              aria-label="Capture photo"
            />
            <div style={{ width: 44 }} />
          </div>
          <button className="ghost-btn" style={{ width: "100%" }} onClick={openFilePicker}>
            Upload a photo instead
          </button>
          {uploadError && (
            <p style={{ color: "var(--bad)", fontSize: 12, textAlign: "center", marginTop: 10 }}>
              {uploadError}
            </p>
          )}
        </>
      ) : (
        <div style={{ display: "flex", gap: 12 }}>
          <button className="ghost-btn" style={{ flex: 1 }} onClick={retake}>
            Retake
          </button>
          <button className="primary-btn" style={{ flex: 1.4 }} onClick={confirm}>
            Analyze product
          </button>
        </div>
      )}

      <p className="footer-note">image processed locally, code checked against an online database</p>
    </div>
  );
}
