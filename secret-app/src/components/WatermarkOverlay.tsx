interface WatermarkOverlayProps {
  sessionId: string;
}

export default function WatermarkOverlay({ sessionId }: WatermarkOverlayProps) {
  // Create a subtle repeating SVG pattern
  const patternId = "watermark-pattern";
  
  return (
    <div className="fixed inset-0 z-[20000] pointer-events-none overflow-hidden opacity-[0.03]">
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern 
            id={patternId} 
            width="200" 
            height="100" 
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-30)"
          >
            <text 
              x="10" 
              y="50" 
              fontFamily="monospace" 
              fontSize="10" 
              fill="white"
            >
              {sessionId}
            </text>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}
