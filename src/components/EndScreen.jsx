import { getShellStateClasses, useShellVisible } from '../hooks/useShellVisible';

const VK_URL = 'https://vk.com/sovcombankfuture';

function VkIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15.07 2H8.93C3.33 2 2 3.33 2 8.93v6.14C2 20.67 3.33 22 8.93 22h6.14c5.6 0 6.93-1.33 6.93-6.93V8.93C22 3.33 20.67 2 15.07 2zm3.15 14.27h-1.4c-.52 0-.68-.42-1.62-1.38-.81-.76-1.17-.87-1.37-.87-.28 0-.36.08-.36.47v1.26c0 .33-.1.53-1.11.53-1.64 0-3.46-.99-4.75-2.82-1.93-2.73-2.46-4.78-2.46-5.2 0-.23.08-.45.47-.45h1.4c.35 0 .48.16.62.53.68 1.97 1.8 3.7 2.26 3.7.17 0 .25-.08.25-.53V9.9c-.05-.95-.55-1.03-.55-1.37 0-.16.13-.32.35-.32h2.2c.3 0 .4.16.4.51v2.89c0 .3.14.41.22.41.17 0 .32-.1.64-.4 1-.1 1.76-1.28 2.26-2.55.15-.36.24-.63.64-.63h1.4c.42 0 .51.21.42.51-.18.84-1.93 3.35-1.93 3.35-.17.28-.24.41 0 .74.17.24.74.74 1.12 1.18.7.78 1.24 1.43 1.46 1.88.17.36.12.57-.3.57z" />
    </svg>
  );
}

export default function EndScreen({ onRestart, exiting = false }) {
  const shellVisible = useShellVisible();
  const shellClassName = getShellStateClasses('endScreenShell', {
    visible: shellVisible,
    exiting,
  });

  return (
    <section
      className={shellClassName}
      aria-live="polite"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="endScreenCard">
        <h2 className="endScreenTitle">Спасибо за прохождение новеллы!</h2>
        <p className="endScreenText">
          Подпишись на наш канал ВКонтакте — там ещё больше полезного про карьеру в банке.
        </p>
        <div className="endScreenActions">
          <a
            className="endScreenVkButton"
            href={VK_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <VkIcon />
            Совкомбанк Будущее
          </a>
          <button type="button" className="endScreenRestartButton" onClick={onRestart}>
            Начать заново
          </button>
        </div>
      </div>
    </section>
  );
}
