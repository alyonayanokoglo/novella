export default function Background({ src, position = 'center center', positionTransitionMs = 0 }) {
  if (!src) {
    return <div className="backgroundLayer fallbackLayer" aria-hidden="true" />;
  }

  const positionTransition =
    positionTransitionMs > 0
      ? `background-position ${positionTransitionMs}ms cubic-bezier(0.4, 0, 0.2, 1)`
      : undefined;

  return (
    <div
      className="backgroundLayer"
      style={{
        backgroundImage: `url(${src})`,
        backgroundPosition: position,
        transition: positionTransition
          ? `opacity 0.4s ease, ${positionTransition}`
          : undefined,
      }}
      aria-hidden="true"
    />
  );
}
