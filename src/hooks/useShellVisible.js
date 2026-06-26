import { useEffect, useState } from 'react';

export const SHELL_FADE_MS = 500;

export function useShellVisible() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      requestAnimationFrame(() => setVisible(true));
    });

    return () => cancelAnimationFrame(frameId);
  }, []);

  return visible;
}

export function getShellStateClasses(baseClass, { visible, exiting, modifiers = [] }) {
  return [
    baseClass,
    'uiShell',
    ...modifiers,
    visible && !exiting && 'uiShellVisible',
    exiting && 'uiShellExiting',
  ]
    .filter(Boolean)
    .join(' ');
}
