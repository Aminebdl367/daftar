import { qrSvgPath } from "@/lib/qr";

// QR code as an SVG: sharp on screen and in print, black on white so every phone can read it.
export default function QR({ text, size = 120, label }) {
  const { d, size: n } = qrSvgPath(text);
  return (
    <svg className="qr" width={size} height={size} viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges" role="img" aria-label={label || text}>
      <rect width={n} height={n} fill="#fff" />
      <path d={d} fill="#000" />
    </svg>
  );
}
