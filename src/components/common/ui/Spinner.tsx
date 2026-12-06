type SpinnerProps = {
  size?: number;
  width?: number;
  strokeWidth?: number;
  color?: string;
  className?: string;
};

export const Spinner = ({
  size,
  width,
  strokeWidth,
  color = 'currentColor',
  className = '',
}: SpinnerProps) => {
  const diameter = (width !== undefined ? width : size) ?? 20;
  const finalStrokeWidth =
    strokeWidth ?? (width !== undefined && size !== undefined ? size : 3);

  return (
    <svg
      version="1.1"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 50 50"
      className={`spinner shrink-0 ${className}`.trim()}
      style={{
        width: `${diameter}px`,
        height: `${diameter}px`,
        strokeWidth: finalStrokeWidth,
      }}
    >
      <circle cx="25" cy="25" r="20" className="path" />
      <circle cx="25" cy="25" r="20" className="active-path" stroke={color} />
    </svg>
  );
};
