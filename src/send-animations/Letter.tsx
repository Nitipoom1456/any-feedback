export function Letter({ x = 110, y = 70, width = 100, height = 72 }: { x?: number; y?: number; width?: number; height?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} rx={10} fill="#FFFFFF" stroke="#E4DCF5" strokeWidth={3} />
      <rect x={x + 16} y={y + 18} width={width - 32} height={6} rx={3} fill="#E9E1FB" />
      <rect x={x + 16} y={y + 32} width={width - 44} height={6} rx={3} fill="#E9E1FB" />
      <rect x={x + 16} y={y + 46} width={width - 56} height={6} rx={3} fill="#FFD9C7" />
    </g>
  )
}
