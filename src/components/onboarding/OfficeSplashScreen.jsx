import { useCallback, useEffect, useRef, useState } from 'react';

const SPLASH_MS = 3000;
const RING_RADIUS = 54;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export default function OfficeSplashScreen({ onContinue }) {
  const [progress, setProgress] = useState(0);
  const onContinueRef = useRef(onContinue);
  const isCompleteRef = useRef(false);

  onContinueRef.current = onContinue;

  const finish = useCallback(() => {
    if (isCompleteRef.current) {
      return;
    }

    isCompleteRef.current = true;
    setProgress(100);
    onContinueRef.current();
  }, []);

  useEffect(() => {
    const startedAt = Date.now();
    let frameId = 0;

    const tick = () => {
      if (isCompleteRef.current) {
        return;
      }

      const elapsed = Date.now() - startedAt;
      const nextProgress = Math.min(100, Math.round((elapsed / SPLASH_MS) * 100));
      setProgress(nextProgress);

      if (elapsed >= SPLASH_MS) {
        finish();
        return;
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);

    return () => window.cancelAnimationFrame(frameId);
  }, [finish]);

  const ringOffset = RING_CIRCUMFERENCE - (progress / 100) * RING_CIRCUMFERENCE;

  return (
    <button
      type="button"
      className="officeSplashButton"
      onClick={finish}
      aria-label="Офис Совкомбанка. Нажмите, чтобы продолжить"
    >
      <div className="officeSplashContent">
        <div
          className="officeSplashLoader"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          aria-label={`Загрузка ${progress}%`}
        >
          <svg className="officeSplashLoaderSvg" viewBox="0 0 120 120" aria-hidden="true">
            <circle className="officeSplashLoaderTrack" cx="60" cy="60" r={RING_RADIUS} />
            <circle
              className="officeSplashLoaderProgress"
              cx="60"
              cy="60"
              r={RING_RADIUS}
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={ringOffset}
            />
          </svg>
          <span className="officeSplashPercent">{progress}%</span>
        </div>

        <p className="officeSplashTitle">ОФИС СОВКОМБАНКА</p>
      </div>
    </button>
  );
}
