import { create } from 'zustand';
import { background, characters, getBackgroundEntry, playerOptions, startScene, startTrust } from '../story/characters';
import { scenes } from '../story/scenes';

const TRANSITION_MS = 340;
const CHARACTER_EXIT_MS = 560;
const DIALOGUE_EXIT_MS = 500;

function delay(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function nextFrame() {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

function getInitialState() {
  const initialScene = scenes[startScene];
  const initialBackgroundKey = initialScene?.background ?? 'desk';
  const initialBackground = getBackgroundEntry(initialBackgroundKey);

  return {
    trust: startTrust,
    sceneId: startScene,
    stepQueue: initialScene ? [...initialScene.steps] : [],
    currentNode: null,
    lastSystemText: '',
    backgroundKey: initialBackgroundKey,
    backgroundPosition: initialBackground?.position ?? background.position,
    backgroundPanTransitionMs: 0,
    characterLayer: {},
    artLayer: null,
    isEnded: false,
    isTransitioning: false,
    isAdvancing: false,
    contentVersion: 0,
    introStep: 'welcome',
    playerGender: 'female',
    playerName: '',
    hasStartedStory: false,
    charactersLeaving: false,
    trustNotification: null,
  };
}

function matchesEndingBranch(branch, trust) {
  const minPass = branch.min === undefined || trust >= branch.min;
  const maxPass = branch.max === undefined || trust <= branch.max;
  return minPass && maxPass;
}

function buildSpeakerLayer(who, currentLayer = {}, overrides = {}) {
  if (who === 'anna' && characters.anna?.sprite) {
    const existing = currentLayer.anna;
    const sprite = overrides.sprite ?? existing?.sprite;

    return {
      anna: {
        who: 'anna',
        position: existing?.position ?? characters.anna.defaultPosition ?? 'right',
        ...(sprite ? { sprite } : {}),
      },
    };
  }

  if (who === 'player') {
    const existing = currentLayer.player;

    return {
      player: {
        who: 'player',
        position: existing?.position ?? characters.player?.defaultPosition ?? 'left',
      },
    };
  }

  return {};
}

export const useNovelStore = create((set, get) => ({
  ...getInitialState(),

  nextStep: async () => {
    const state = get();

    if (state.isEnded || state.isTransitioning || state.isAdvancing) {
      return;
    }

    if (state.currentNode?.type === 'choice') {
      return;
    }

    set({ isAdvancing: true });

    try {
      if (get().currentNode?.type === 'say') {
        if (get().stepQueue.length === 0) {
          return;
        }

        const hasCharacters = Object.keys(get().characterLayer).length > 0;
        const exitMs = hasCharacters
          ? Math.max(DIALOGUE_EXIT_MS, CHARACTER_EXIT_MS)
          : DIALOGUE_EXIT_MS;

        set({ isTransitioning: true });
        if (hasCharacters) {
          set({ charactersLeaving: true });
        }

        await delay(exitMs);
        set({ currentNode: null, characterLayer: {}, charactersLeaving: false, isTransitioning: false });
        await nextFrame();
        await nextFrame();
      }

      while (true) {
        const fresh = get();
        const [step, ...rest] = fresh.stepQueue;

        if (!step) {
          set({
            isEnded: true,
            currentNode: { type: 'end', text: 'Конец истории' },
            contentVersion: get().contentVersion + 1,
          });
          return;
        }

        set({ stepQueue: rest });

        if (step.type === 'bg') {
          const entry = getBackgroundEntry(step.background);
          const bgUpdate = {
            isTransitioning: true,
            backgroundKey: step.background ?? null,
          };

          if (!step.keepPosition) {
            bgUpdate.backgroundPosition = entry?.position ?? background.position;
            bgUpdate.backgroundPanTransitionMs = 0;
          }

          set(bgUpdate);
          await delay(TRANSITION_MS);
          set({ isTransitioning: false });
          continue;
        }

        if (step.type === 'show') {
          if (step.who) {
            set((current) => ({
              isTransitioning: true,
              characterLayer: {
                ...current.characterLayer,
                [step.who]: {
                  who: step.who,
                  position:
                    step.position ??
                    characters[step.who]?.defaultPosition ??
                    'center',
                  ...(step.sprite ? { sprite: step.sprite } : {}),
                },
              },
            }));
            await delay(TRANSITION_MS);
            set({ isTransitioning: false });
          }
          continue;
        }

        if (step.type === 'hide') {
          if (step.who) {
            set((current) => {
              const nextLayer = { ...current.characterLayer };
              delete nextLayer[step.who];
              return { isTransitioning: true, characterLayer: nextLayer };
            });
            await delay(TRANSITION_MS);
            set({ isTransitioning: false });
          }
          continue;
        }

        if (step.type === 'art') {
          set({ isTransitioning: true, artLayer: step.src ?? null });
          await delay(TRANSITION_MS);
          set({ isTransitioning: false });
          continue;
        }

        if (step.type === 'music') {
          continue;
        }

        if (step.type === 'goto') {
          const targetScene = scenes[step.scene];
          if (!targetScene) {
            continue;
          }

          set({
            isTransitioning: true,
            sceneId: step.scene,
            stepQueue: [...targetScene.steps],
          });
          await delay(TRANSITION_MS);
          set({ isTransitioning: false });
          continue;
        }

        if (step.type === 'pan') {
          const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          const left = step.left ?? 'left center';
          const right = step.right ?? 'right center';
          const pauseMs = step.pauseMs ?? 1000;
          const toLeftMs = step.toLeftMs ?? 3000;
          const toRightMs = step.toRightMs ?? 5000;

          set({ isTransitioning: true });

          if (prefersReducedMotion) {
            set({ backgroundPosition: right, backgroundPanTransitionMs: 0 });
            await delay(100);
            set({ isTransitioning: false });
            continue;
          }

          set({ backgroundPanTransitionMs: toLeftMs });
          await nextFrame();
          await nextFrame();
          set({ backgroundPosition: left });
          await delay(toLeftMs);
          await delay(pauseMs);

          set({ backgroundPanTransitionMs: toRightMs });
          await nextFrame();
          await nextFrame();
          set({ backgroundPosition: right });
          await delay(toRightMs);

          set({ isTransitioning: false, backgroundPanTransitionMs: 0 });
          continue;
        }

        if (step.type === 'resetBgPosition') {
          const entry = getBackgroundEntry(get().backgroundKey);
          const defaultPosition = entry?.position ?? background.position;
          const transitionMs = step.transitionMs ?? 5000;
          const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

          set({ isTransitioning: true });

          if (prefersReducedMotion) {
            set({
              backgroundPosition: defaultPosition,
              backgroundPanTransitionMs: 0,
              isTransitioning: false,
            });
            continue;
          }

          set({ backgroundPanTransitionMs: transitionMs });
          await nextFrame();
          await nextFrame();
          set({ backgroundPosition: defaultPosition });
          await delay(transitionMs);
          set({ isTransitioning: false, backgroundPanTransitionMs: 0 });
          continue;
        }

        if (step.type === 'choice') {
          const characterLayer = {};

          for (const entry of step.characters ?? []) {
            characterLayer[entry.who] = {
              who: entry.who,
              position:
                entry.position ??
                characters[entry.who]?.defaultPosition ??
                'center',
              ...(entry.sprite ? { sprite: entry.sprite } : {}),
            };
          }

          set((current) => ({
            ...(Object.keys(characterLayer).length ? { characterLayer } : {}),
            currentNode: {
              type: 'choice',
              options: step.options ?? [],
              prompt: step.prompt ?? current.lastSystemText ?? '',
              promptWho: step.promptWho ?? 'system',
            },
            contentVersion: current.contentVersion + 1,
          }));
          return;
        }

        if (step.type === 'ending') {
          const branch = (step.branches ?? []).find((candidate) =>
            matchesEndingBranch(candidate, get().trust),
          );

          if (branch?.steps?.length) {
            set((current) => ({
              stepQueue: [...branch.steps, ...current.stepQueue],
            }));
          }
          continue;
        }

        if (step.type === 'say') {
          const nextStep = rest[0];
          if (step.who === 'system' && nextStep?.type === 'choice') {
            set((current) => ({
              characterLayer: {},
              currentNode: {
                type: 'choice',
                options: nextStep.options ?? [],
                prompt: step.text,
                promptWho: nextStep.promptWho ?? 'system',
              },
              lastSystemText: step.text,
              stepQueue: rest.slice(1),
              contentVersion: current.contentVersion + 1,
            }));
            return;
          }

          if (step.who === 'player' && nextStep?.type === 'choice') {
            const characterLayer = {};

            for (const entry of nextStep.characters ?? [{ who: 'player', position: 'left' }]) {
              characterLayer[entry.who] = {
                who: entry.who,
                position:
                  entry.position ??
                  characters[entry.who]?.defaultPosition ??
                  'center',
                ...(entry.sprite ? { sprite: entry.sprite } : {}),
              };
            }

            set((current) => ({
              characterLayer,
              currentNode: {
                type: 'choice',
                options: nextStep.options ?? [],
                prompt: step.text,
                promptWho: 'player',
              },
              stepQueue: rest.slice(1),
              contentVersion: current.contentVersion + 1,
            }));
            return;
          }

          set((current) => ({
            characterLayer: buildSpeakerLayer(step.who, current.characterLayer, {
              sprite: step.sprite,
            }),
            currentNode: { type: 'say', who: step.who, text: step.text },
            lastSystemText: step.who === 'system' ? step.text : current.lastSystemText,
            contentVersion: current.contentVersion + 1,
          }));
          return;
        }

        if (step.type === 'end') {
          set({
            isEnded: true,
            currentNode: { type: 'end', text: 'Конец истории' },
            contentVersion: get().contentVersion + 1,
          });
          return;
        }
      }
    } finally {
      set({ isAdvancing: false });
    }
  },

  chooseOption: async (index) => {
    const { currentNode, isTransitioning, isAdvancing } = get();

    if (currentNode?.type !== 'choice' || isTransitioning || isAdvancing) {
      return;
    }

    const selectedOption = currentNode.options[index];
    if (!selectedOption) {
      return;
    }

    set({ isAdvancing: true, isTransitioning: true });

    try {
      await delay(DIALOGUE_EXIT_MS);

      set((state) => {
        const extraSteps = [];

        if (selectedOption.reply) {
          extraSteps.push({ type: 'say', who: 'anna', text: selectedOption.reply });
        }

        if (selectedOption.goto) {
          extraSteps.push({ type: 'goto', scene: selectedOption.goto });
        }

        const trustDelta = selectedOption.trust ?? 0;

        return {
          trust: state.trust + trustDelta,
          trustNotification: trustDelta !== 0 ? trustDelta : null,
          currentNode: null,
          stepQueue: [...extraSteps, ...state.stepQueue],
          isTransitioning: false,
          isAdvancing: false,
        };
      });

      await get().nextStep();
    } finally {
      set({ isAdvancing: false });
    }
  },

  restart: () => {
    set(getInitialState());
  },

  skipToEnd: () => {
    set({
      stepQueue: [],
      isEnded: true,
      currentNode: { type: 'end', text: 'История пропущена' },
    });
  },

  start: () => {
    if (get().currentNode || get().isEnded || get().introStep !== null) {
      return;
    }
    get().nextStep();
  },

  setIntroStep: (introStep) => set({ introStep }),

  setPlayerGender: (playerGender) => set({ playerGender }),

  setPlayerName: (playerName) => set({ playerName }),

  finishIntro: () => {
    set({ introStep: null, hasStartedStory: true });
  },

  clearTrustNotification: () => set({ trustNotification: null }),

  getSpeaker: (who) => {
    const base = characters[who] ?? { name: who ?? '', color: '#ffffff' };

    if (who === 'player') {
      const playerName = get().playerName.trim();
      return {
        ...base,
        name: playerName || base.name,
      };
    }

    return base;
  },
  getBackgroundUrl: () => getBackgroundEntry(get().backgroundKey)?.src ?? null,
  getBackgroundPosition: () => get().backgroundPosition,
  getCharactersForRender: () => Object.values(get().characterLayer),
  getArtUrl: () => get().artLayer,
  getPlayerSprite: () => {
    const gender = get().playerGender;
    return playerOptions.find((option) => option.id === gender)?.sprite ?? playerOptions[0].sprite;
  },
}));
