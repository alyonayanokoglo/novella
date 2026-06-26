export const playerOptions = [
  {
    id: 'female',
    label: 'Женский персонаж',
    sprite: '/images/char/player_female.png',
  },
  {
    id: 'male',
    label: 'Мужской персонаж',
    sprite: '/images/char/player_male.png',
  },
];

export const characters = {
  narrator: { name: "", color: "#cdd3e0" },
  system: { name: "Ситуация", color: "#57abf5" },
  player: { name: "Вы", color: "#7fd0c8", defaultPosition: "left" },
  anna: {
    name: "Анна Ивановна",
    color: "#f0a6c8",
    sprite: "/images/char/anna_default.png",
    defaultPosition: "right",
  },
};

export const background = {
  src: '/images/bg/bank_hall%202.png',
  position: 'calc(50% + 100px) center',
};

export const backgrounds = {
  waiting_empty: {
    src: '/images/bg/bank_hall_3.png',
    position: 'calc(50% + 100px) center',
  },
  desk: background,
};

export function getBackgroundEntry(key) {
  if (!key) {
    return null;
  }

  const entry = backgrounds[key];
  if (!entry) {
    return null;
  }

  return {
    src: entry.src,
    position: entry.position ?? background.position,
  };
}

export const startTrust = 0;
export const endings = { win: 22, doubt: 11 };
export const startScene = "start";
