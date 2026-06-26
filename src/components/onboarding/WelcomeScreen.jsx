export default function WelcomeScreen({ onContinue }) {
  return (
    <section className="introPanel introPanelWelcome">
      <p className="introEyebrow">Совкомбанк</p>
      <h1 className="introTitle">Добро пожаловать!</h1>
      <p className="introSubtitle">
        Вы в игре-новелле от Совкомбанка. Помогите клиенту разобраться с рассрочкой и пройти
        рабочий день в отделении.
      </p>
      <button type="button" className="introPrimaryButton" onClick={onContinue}>
        Начать
      </button>
    </section>
  );
}
