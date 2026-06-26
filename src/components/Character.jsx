import { characters as characterMap } from '../story/characters';
import { useNovelStore } from '../engine/store';

export default function Character({ characters, appearanceKey = 0 }) {
  const getPlayerSprite = useNovelStore((state) => state.getPlayerSprite);
  const charactersLeaving = useNovelStore((state) => state.charactersLeaving);

  if (!characters?.length) {
    return null;
  }

  return (
    <div className="characterLayer" aria-hidden="true">
      {characters.map((character) => {
        const definition = characterMap[character.who];
        const sprite =
          character.who === 'player'
            ? getPlayerSprite()
            : character.sprite ?? definition?.sprite;

        if (!sprite) {
          return null;
        }

        return (
          <div
            key={`${character.who}-${appearanceKey}`}
            className={`characterSprite character-${character.who} character${character.position[0].toUpperCase()}${character.position.slice(1)} ${charactersLeaving ? 'characterLeaving' : ''}`}
          >
            <img className="characterImage" src={sprite} alt="" />
          </div>
        );
      })}
    </div>
  );
}
