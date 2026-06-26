import { useCallback, useEffect, useState } from 'react';
import { useBackgroundMusic } from './hooks/useBackgroundMusic';
import ArtLayer from './components/ArtLayer';
import Background from './components/Background';
import Character from './components/Character';
import Choices from './components/Choices';
import DialogueBox from './components/DialogueBox';
import EndScreen from './components/EndScreen';
import Menu from './components/Menu';
import StatChangeNotice from './components/StatChangeNotice';
import OnboardingFlow from './components/onboarding/OnboardingFlow';
import { useNovelStore } from './engine/store';

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuNotice, setMenuNotice] = useState('');
  const [showIntroOverlay, setShowIntroOverlay] = useState(true);
  const [storyEntering, setStoryEntering] = useState(false);
  const [storyReady, setStoryReady] = useState(false);

  const currentNode = useNovelStore((state) => state.currentNode);
  const introStep = useNovelStore((state) => state.introStep);
  const hasStartedStory = useNovelStore((state) => state.hasStartedStory);
  const isEnded = useNovelStore((state) => state.isEnded);
  const isTransitioning = useNovelStore((state) => state.isTransitioning);
  const nextStep = useNovelStore((state) => state.nextStep);
  const restart = useNovelStore((state) => state.restart);
  const skipToEnd = useNovelStore((state) => state.skipToEnd);
  const chooseOption = useNovelStore((state) => state.chooseOption);
  const contentVersion = useNovelStore((state) => state.contentVersion);
  const getSpeaker = useNovelStore((state) => state.getSpeaker);
  const getBackgroundUrl = useNovelStore((state) => state.getBackgroundUrl);
  const getCharactersForRender = useNovelStore((state) => state.getCharactersForRender);
  const getArtUrl = useNovelStore((state) => state.getArtUrl);
  const finishIntro = useNovelStore((state) => state.finishIntro);
  const start = useNovelStore((state) => state.start);
  const { play: playBackgroundMusic } = useBackgroundMusic();

  useEffect(() => {
    if (introStep) {
      setShowIntroOverlay(true);
      setStoryEntering(false);
      setStoryReady(false);
    }
  }, [introStep]);

  const handleStoryExitStart = useCallback(() => {
    setStoryEntering(true);
    playBackgroundMusic();
  }, [playBackgroundMusic]);

  const handleStoryExitComplete = useCallback(() => {
    setShowIntroOverlay(false);
    setStoryEntering(false);
    setStoryReady(true);
    finishIntro();
    start();
  }, [finishIntro, start]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (introStep || showIntroOverlay || menuOpen || isTransitioning || storyEntering) {
        return;
      }

      if (event.key !== ' ' && event.key !== 'Enter') {
        return;
      }

      if (currentNode?.type === 'choice') {
        return;
      }

      event.preventDefault();
      nextStep();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    currentNode?.type,
    introStep,
    showIntroOverlay,
    storyEntering,
    isTransitioning,
    menuOpen,
    nextStep,
  ]);

  const speaker = currentNode?.type === 'say' ? getSpeaker(currentNode.who) : null;
  const isHeroSay =
    (currentNode?.type === 'say' && (currentNode.who === 'anna' || currentNode.who === 'player')) ||
    (currentNode?.type === 'choice' && currentNode.promptWho === 'player');
  const isNarratorSay =
    currentNode?.type === 'say' && (currentNode.who === 'narrator' || currentNode.who === 'system');
  const choicePromptWho =
    currentNode?.type === 'choice' ? currentNode.promptWho ?? 'system' : 'system';
  const choiceSpeaker =
    currentNode?.type === 'choice' && currentNode.prompt ? getSpeaker(choicePromptWho) : null;
  const backgroundUrl = getBackgroundUrl();
  const backgroundPosition = useNovelStore((state) => state.backgroundPosition);
  const backgroundPanTransitionMs = useNovelStore((state) => state.backgroundPanTransitionMs);
  const artUrl = getArtUrl();
  const visibleCharacters = getCharactersForRender();

  useEffect(() => {
    if (!menuNotice) {
      return undefined;
    }

    const timer = window.setTimeout(() => setMenuNotice(''), 1800);
    return () => window.clearTimeout(timer);
  }, [menuNotice]);

  const handleMenuAction = (action) => {
    setMenuOpen(false);

    if (action === 'skip') {
      skipToEnd();
      return;
    }

    if (action === 'restartChapter' || action === 'restartStory') {
      restart();
      return;
    }

    if (action === 'save') {
      setMenuNotice('Сохранения добавим на следующем шаге');
      return;
    }

    if (action === 'slots') {
      setMenuNotice('Слоты сохранения пока в разработке');
      return;
    }

    if (action === 'exit') {
      setMenuNotice('Выход появится в web-app версии');
    }
  };

  return (
    <div className="appShell">
      <Background
        src={backgroundUrl}
        position={backgroundPosition}
        positionTransitionMs={backgroundPanTransitionMs}
      />

      {hasStartedStory && (
        <main
          className={`novelApp ${storyEntering ? 'novelAppStoryEnter' : ''} ${storyReady ? 'novelAppReady' : ''}`}
          onClick={() => {
            if (menuOpen) {
              setMenuOpen(false);
              return;
            }

            if (isTransitioning || storyEntering) {
              return;
            }

            if (currentNode?.type !== 'choice') {
              nextStep();
            }
          }}
        >
          <ArtLayer src={artUrl} />
          <Character characters={visibleCharacters} appearanceKey={contentVersion} />
          <button
            type="button"
            className="menuToggleButton"
            onClick={(event) => {
              event.stopPropagation();
              setMenuOpen((current) => !current);
            }}
          >
            Меню
          </button>

          <Menu isOpen={menuOpen} onAction={handleMenuAction} onClose={() => setMenuOpen(false)} />

          <StatChangeNotice />

          <section
            className={`uiLayer ${storyReady ? 'uiLayerReady' : ''} ${isNarratorSay ? 'withNarratorSay' : ''} ${isHeroSay ? 'withHeroSay' : ''} ${currentNode?.type === 'choice' ? 'withChoices' : ''}`}
          >
            {currentNode?.type === 'say' && (
              <DialogueBox
                key={`dialogue-${contentVersion}`}
                speaker={speaker}
                text={currentNode.text}
                who={currentNode.who}
                exiting={isTransitioning}
              />
            )}

            {currentNode?.type === 'choice' && (
              <>
                {currentNode.prompt && (
                  <DialogueBox
                    key={`dialogue-choice-${contentVersion}`}
                    speaker={choiceSpeaker}
                    text={currentNode.prompt}
                    who={choicePromptWho}
                    exiting={isTransitioning}
                  />
                )}
                <Choices
                  options={currentNode.options}
                  onChoose={chooseOption}
                  disabled={isTransitioning}
                  exiting={isTransitioning}
                />
              </>
            )}

            {isEnded && currentNode?.type === 'end' && (
              <EndScreen
                key={`end-screen-${contentVersion}`}
                onRestart={restart}
                exiting={isTransitioning}
              />
            )}
          </section>

          {menuNotice && <p className="menuNotice">{menuNotice}</p>}
        </main>
      )}

      {showIntroOverlay && (
        <OnboardingFlow
          onStoryExitStart={handleStoryExitStart}
          onStoryExitComplete={handleStoryExitComplete}
        />
      )}
    </div>
  );
}

export default App;
