import NamePlate from './NamePlate';
import { getShellStateClasses, useShellVisible } from '../hooks/useShellVisible';

export { SHELL_FADE_MS } from '../hooks/useShellVisible';

function isPlaceholder(who) {
  return who === 'narrator' || who === 'system';
}

export default function DialogueBox({ speaker, text, who, exiting = false, hint = null, hideNamePlate = false }) {
  const placeholder = isPlaceholder(who);
  const shellVisible = useShellVisible();

  if (!text) {
    return null;
  }

  const shellClassName = getShellStateClasses('dialogueShell', {
    visible: shellVisible,
    exiting,
    modifiers: placeholder ? ['dialogueShellPlaceholder'] : [],
  });

  return (
    <section className={shellClassName} aria-live="polite">
      {!hideNamePlate && <NamePlate who={who} name={speaker?.name} />}
      <p className="dialogueText">{text}</p>
      {hint && <p className="dialogueHint">{hint}</p>}
    </section>
  );
}
