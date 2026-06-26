import { useEffect, useState } from 'react';
import { getShellStateClasses, SHELL_FADE_MS, useShellVisible } from '../hooks/useShellVisible';
import { useNovelStore } from '../engine/store';

const DISPLAY_MS = 2200;

function formatDelta(delta) {
  if (delta > 0) {
    return `+${delta}`;
  }

  return String(delta);
}

function StatChangeNoticeShell({ delta, onExitComplete }) {
  const shellVisible = useShellVisible();
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const exitTimer = window.setTimeout(() => setExiting(true), DISPLAY_MS);
    const doneTimer = window.setTimeout(onExitComplete, DISPLAY_MS + SHELL_FADE_MS);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onExitComplete]);

  const shellClassName = getShellStateClasses('statChangeNotice', {
    visible: shellVisible,
    exiting,
    modifiers: [delta > 0 ? 'statChangeNoticePositive' : 'statChangeNoticeNegative'],
  });

  return (
    <div className={shellClassName} role="status" aria-live="polite">
      <span className="statChangeLabel">Доверие</span>
      <span className="statChangeDelta">{formatDelta(delta)}</span>
    </div>
  );
}

export default function StatChangeNotice() {
  const trustNotification = useNovelStore((state) => state.trustNotification);
  const clearTrustNotification = useNovelStore((state) => state.clearTrustNotification);
  const [shellKey, setShellKey] = useState(0);

  useEffect(() => {
    if (trustNotification !== null) {
      setShellKey((current) => current + 1);
    }
  }, [trustNotification]);

  if (trustNotification === null) {
    return null;
  }

  return (
    <StatChangeNoticeShell
      key={shellKey}
      delta={trustNotification}
      onExitComplete={clearTrustNotification}
    />
  );
}
