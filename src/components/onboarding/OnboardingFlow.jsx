import { useCallback, useEffect, useRef, useState } from 'react';
import CharacterSelectScreen from './CharacterSelectScreen';
import NameInputScreen from './NameInputScreen';
import OfficeSplashScreen from './OfficeSplashScreen';
import WelcomeScreen from './WelcomeScreen';
import { useNovelStore } from '../../engine/store';

const INTRO_LEAVE_MS = 550;
const INTRO_ENTER_MS = 450;
const INTRO_OFFICE_ENTER_MS = 800;
const INTRO_TO_STORY_MS = 1000;

export default function OnboardingFlow({ onStoryExitStart, onStoryExitComplete }) {
  const introStep = useNovelStore((state) => state.introStep);
  const playerGender = useNovelStore((state) => state.playerGender);
  const playerName = useNovelStore((state) => state.playerName);
  const setIntroStep = useNovelStore((state) => state.setIntroStep);
  const setPlayerGender = useNovelStore((state) => state.setPlayerGender);
  const setPlayerName = useNovelStore((state) => state.setPlayerName);

  const [displayStep, setDisplayStep] = useState(introStep ?? 'officeSplash');
  const [transitionPhase, setTransitionPhase] = useState('idle');
  const [isExitingToStory, setIsExitingToStory] = useState(false);
  const isExitingToStoryRef = useRef(false);

  const isOfficeSplash = displayStep === 'officeSplash';
  const isTransitioning = transitionPhase !== 'idle' || isExitingToStory;

  useEffect(() => {
    if (introStep === 'welcome' && displayStep !== 'welcome' && !isTransitioning) {
      setDisplayStep('welcome');
      setTransitionPhase('idle');
      setIsExitingToStory(false);
      isExitingToStoryRef.current = false;
    }
  }, [introStep, displayStep, isTransitioning]);

  const goToStep = useCallback(
    (nextStep) => {
      if (nextStep === displayStep || isTransitioning) {
        return;
      }

      setTransitionPhase('leaving');

      window.setTimeout(() => {
        setDisplayStep(nextStep);
        setIntroStep(nextStep);
        setTransitionPhase('entering');

        const enterMs = nextStep === 'officeSplash' ? INTRO_OFFICE_ENTER_MS : INTRO_ENTER_MS;

        window.setTimeout(() => {
          setTransitionPhase('idle');
        }, enterMs);
      }, INTRO_LEAVE_MS);
    },
    [displayStep, isTransitioning, setIntroStep],
  );

  const handleFinishStory = useCallback(() => {
    if (isExitingToStoryRef.current) {
      return;
    }

    isExitingToStoryRef.current = true;
    setIsExitingToStory(true);
    onStoryExitStart?.();

    window.setTimeout(() => {
      onStoryExitComplete?.();
    }, INTRO_TO_STORY_MS);
  }, [onStoryExitComplete, onStoryExitStart]);

  const transitionClass =
    transitionPhase === 'leaving'
      ? 'introStepTransitionLeaving'
      : transitionPhase === 'entering'
        ? `introStepTransitionEntering${displayStep === 'officeSplash' ? ' introStepTransitionOffice' : ''}`
        : 'introStepTransitionIdle';

  const screenClass = isOfficeSplash ? 'splashScreen' : 'introScreen';

  return (
    <div className={`introFlowLayer ${screenClass} ${isExitingToStory ? 'introExitingToStory' : ''}`}>
      <div className={isOfficeSplash ? 'splashOverlay' : 'introOverlay'} aria-hidden="true" />

      <div className={`introStepTransition ${transitionClass}`}>
        {displayStep === 'welcome' && (
          <WelcomeScreen onContinue={() => goToStep('character')} />
        )}

        {displayStep === 'character' && (
          <CharacterSelectScreen
            initialGender={playerGender}
            onConfirm={(gender) => {
              setPlayerGender(gender);
              goToStep('name');
            }}
          />
        )}

        {displayStep === 'name' && (
          <NameInputScreen
            initialName={playerName}
            onConfirm={(name) => {
              setPlayerName(name);
              goToStep('officeSplash');
            }}
          />
        )}

        {displayStep === 'officeSplash' && (
          <OfficeSplashScreen onContinue={handleFinishStory} />
        )}
      </div>
    </div>
  );
}
