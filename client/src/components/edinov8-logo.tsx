export function Ednov8Logo({ className = "", size = 32 }: { className?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="EDNOV8 AI Logo"
      className={className}
    >
      {/* Brain/lightbulb mashup — representing AI + Innovation */}
      <rect x="4" y="4" width="40" height="40" rx="10" fill="currentColor" opacity="0.1" />
      <path
        d="M24 10C18.48 10 14 14.48 14 20c0 3.31 1.61 6.25 4.1 8.07V32a2 2 0 002 2h7.8a2 2 0 002-2v-3.93C32.39 26.25 34 23.31 34 20c0-5.52-4.48-10-10-10z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M20 36h8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M21 38h6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      {/* Neural connection lines */}
      <path d="M24 10V7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M17 13l-2-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M31 13l2-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      {/* Inner filament / infinity hint */}
      <path
        d="M21 22c0-1.66 1.34-3 3-3s3 1.34 3 3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
