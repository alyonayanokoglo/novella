import { useEffect, useState } from 'react';
import { playerOptions } from '../../story/characters';

const SWITCH_MS = 460;

function ArrowIcon({ direction }) {
  return (
    <svg
      className="introArrowIcon"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d={direction === 'left' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function CharacterSelectScreen({ initialGender, onConfirm }) {
  const [index, setIndex] = useState(() =>
    Math.max(0, playerOptions.findIndex((option) => option.id === initialGender)),
  );
  const [previousIndex, setPreviousIndex] = useState(null);
  const [slideDirection, setSlideDirection] = useState(1);
  const [isSwitching, setIsSwitching] = useState(false);

  const current = playerOptions[index] ?? playerOptions[0];
  const previous = previousIndex === null ? null : playerOptions[previousIndex];

  useEffect(() => {
    if (previousIndex === null) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setPreviousIndex(null);
      setIsSwitching(false);
    }, SWITCH_MS);

    return () => window.clearTimeout(timer);
  }, [previousIndex, index]);

  const changeCharacter = (nextIndex, direction) => {
    if (isSwitching || nextIndex === index) {
      return;
    }

    setSlideDirection(direction);
    setPreviousIndex(index);
    setIsSwitching(true);
    setIndex(nextIndex);
  };

  const goPrev = () => {
    const nextIndex = (index - 1 + playerOptions.length) % playerOptions.length;
    changeCharacter(nextIndex, -1);
  };

  const goNext = () => {
    const nextIndex = (index + 1) % playerOptions.length;
    changeCharacter(nextIndex, 1);
  };

  const switchOffset = `${slideDirection * 36}px`;

  return (
    <section className="introCharacterLayout">
      <div className="introCharacterPreview" aria-hidden="true">
        <div className="introCharacterSprite">
          {previous && (
            <img
              className="introCharacterImage introCharacterImageLeaving"
              style={{ '--switch-offset': switchOffset }}
              src={previous.sprite}
              alt=""
            />
          )}
          <img
            key={current.id}
            className={`introCharacterImage ${previous ? 'introCharacterImageEntering' : ''}`}
            style={{ '--switch-offset': switchOffset }}
            src={current.sprite}
            alt=""
          />
        </div>
      </div>

      <section className="introPanel introPanelCharacter">
        <p className="introPanelHint">Выберите своего персонажа</p>

        <div className="introPicker">
          <button
            type="button"
            className="introArrowButton"
            aria-label="Предыдущий персонаж"
            onClick={goPrev}
            disabled={isSwitching}
          >
            <ArrowIcon direction="left" />
          </button>
          <p key={current.id} className="introPickerLabel introPickerLabelSwitch">
            {current.label}
          </p>
          <button
            type="button"
            className="introArrowButton"
            aria-label="Следующий персонаж"
            onClick={goNext}
            disabled={isSwitching}
          >
            <ArrowIcon direction="right" />
          </button>
        </div>

        <button
          type="button"
          className="introPrimaryButton"
          onClick={() => onConfirm(current.id)}
        >
          Выбрать
        </button>
      </section>
    </section>
  );
}
