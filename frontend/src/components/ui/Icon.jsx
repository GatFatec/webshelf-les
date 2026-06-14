export default function Icon({ id, size = 14, style, className }) {
  return (
    <svg
      width={size}
      height={size}
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style }}
      className={className}
    >
      <use href={`/icons.svg#ic-${id}`} />
    </svg>
  );
}
