const MENU_ITEMS = [
  { id: 'save', label: 'Сохранить' },
  { id: 'slots', label: 'Слоты сохранения' },
  { id: 'skip', label: 'Пропустить' },
  { id: 'restartChapter', label: 'Начать заново главу' },
  { id: 'restartStory', label: 'Начать заново историю' },
  { id: 'exit', label: 'Выйти' },
];

export default function Menu({ isOpen, onAction, onClose }) {
  if (!isOpen) {
    return null;
  }

  return (
    <section
      className="menuOverlay"
      onClick={(event) => {
        event.stopPropagation();
        onClose();
      }}
    >
      <div
        className="menuPanel"
        onClick={(event) => {
          event.stopPropagation();
        }}
      >
        <h2 className="menuTitle">Меню</h2>
        <div className="menuItems">
          {MENU_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="menuItemButton"
              onClick={() => onAction(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
