export default function ArtLayer({ src }) {
  if (!src) {
    return null;
  }

  return (
    <div className="artLayer" aria-hidden="true">
      <img src={src} alt="" className="artImage" />
    </div>
  );
}
