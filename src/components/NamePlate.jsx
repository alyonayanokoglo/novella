function isPlaceholder(who) {
  return who === 'narrator' || who === 'system';
}

export default function NamePlate({ who, name }) {
  if (isPlaceholder(who)) {
    return (
      <p className="namePlatePlaceholder" aria-label={name || 'Говорящий'}>
        ...
      </p>
    );
  }

  if (!name) {
    return null;
  }

  return (
    <p className="namePlate" aria-label={name}>
      {name}
    </p>
  );
}
