export default function AppIcon({ name, className = 'h-5 w-5', alt = '' }) {
  return (
    <img
      src={`/icons/${name}.svg`}
      alt={alt}
      className={`inline-block shrink-0 object-contain ${className}`}
      draggable="false"
    />
  );
}
