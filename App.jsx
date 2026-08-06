import { useState } from "react";
import WelcomeScreen from "./components/WelcomeScreen.jsx";
import ScanScreen from "./components/ScanScreen.jsx";
import AnalyzingScreen from "./components/AnalyzingScreen.jsx";
import ResultScreen from "./components/ResultScreen.jsx";

const SCREENS = {
  WELCOME: "welcome",
  SCAN: "scan",
  ANALYZING: "analyzing",
  RESULT: "result",
};

export default function App() {
  const [screen, setScreen] = useState(SCREENS.WELCOME);
  const [capturedImage, setCapturedImage] = useState(null);
  const [result, setResult] = useState(null);

  const handleCaptured = (imageDataUrl) => {
    setCapturedImage(imageDataUrl);
    setScreen(SCREENS.ANALYZING);
  };

  // Called by AnalyzingScreen once the QR/barcode has been read and checked
  // against the online product database (see lib/lookup.js).
  const handleAnalysisDone = (analysisResult) => {
    setResult(analysisResult);
    setScreen(SCREENS.RESULT);
  };

  const reset = () => {
    setCapturedImage(null);
    setResult(null);
    setScreen(SCREENS.SCAN);
  };

  return (
    <div className="app-shell">
      <div className="topbar">
        <div className="brand">
          <span className="brand-mark">V</span>
          Verifai
        </div>
        <span className="status-chip">demo build</span>
      </div>

      {screen === SCREENS.WELCOME && (
        <WelcomeScreen onStart={() => setScreen(SCREENS.SCAN)} />
      )}

      {screen === SCREENS.SCAN && (
        <ScanScreen
          onCaptured={handleCaptured}
          onBack={() => setScreen(SCREENS.WELCOME)}
        />
      )}

      {screen === SCREENS.ANALYZING && (
        <AnalyzingScreen capturedImage={capturedImage} onDone={handleAnalysisDone} />
      )}

      {screen === SCREENS.RESULT && result && (
        <ResultScreen result={result} onScanAnother={reset} />
      )}
    </div>
  );
}
