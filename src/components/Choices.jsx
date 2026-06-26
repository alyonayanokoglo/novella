import { getShellStateClasses, useShellVisible } from '../hooks/useShellVisible';

export default function Choices({ options, onChoose, disabled = false, exiting = false }) {
  const shellVisible = useShellVisible();

  if (!options?.length) {
    return null;
  }

  const shellClassName = getShellStateClasses('choicesShell', {
    visible: shellVisible,
    exiting,
  });

  return (
    <section className={shellClassName} aria-label="Варианты ответа">
      {options.map((option, index) => (
        <button
          key={`${option.text}-${index}`}
          type="button"
          className="choiceButton"
          disabled={disabled}
          onClick={(event) => {
            event.stopPropagation();
            onChoose(index);
          }}
        >
          {option.text}
        </button>
      ))}
    </section>
  );
}
