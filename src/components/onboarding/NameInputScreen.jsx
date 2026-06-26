import { useState } from 'react';

export default function NameInputScreen({ initialName, onConfirm }) {
  const [name, setName] = useState(initialName);

  const trimmed = name.trim();
  const canSubmit = trimmed.length > 0;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!canSubmit) {
      return;
    }
    onConfirm(trimmed);
  };

  return (
    <section className="introPanel introPanelName">
      <p className="introPanelHint">Введите имя</p>
      <h2 className="introTitle introTitleSmall">Как вас зовут?</h2>
      <p className="introSubtitle">
        Это имя будет отображаться в диалогах с клиентами.
      </p>

      <form className="introNameForm" onSubmit={handleSubmit}>
        <input
          className="introNameInput"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Ваше имя"
          maxLength={24}
          autoFocus
        />
        <button type="submit" className="introPrimaryButton" disabled={!canSubmit}>
          Продолжить
        </button>
      </form>
    </section>
  );
}
