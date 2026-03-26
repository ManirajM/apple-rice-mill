export default function AppleLogo({ size = 36, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Apple body - green base */}
      <ellipse cx="50" cy="58" rx="32" ry="34" fill="#2d6a4f" />
      {/* Red highlight on right side */}
      <ellipse cx="62" cy="52" rx="20" ry="28" fill="#dc2626" opacity="0.85" />
      {/* Red highlight on left side */}
      <ellipse cx="38" cy="55" rx="14" ry="22" fill="#ef4444" opacity="0.5" />
      {/* Shine/highlight */}
      <ellipse cx="38" cy="45" rx="8" ry="12" fill="white" opacity="0.2" />
      {/* Stem */}
      <path d="M50 24 C50 24, 52 12, 50 8 C48 4, 46 6, 48 10 C50 14, 50 24, 50 24Z" fill="#5D4037" />
      {/* Leaf */}
      <path d="M50 18 C54 10, 66 8, 70 12 C66 10, 56 14, 52 20Z" fill="#43a047" />
      {/* Small leaf vein */}
      <path d="M52 18 C58 12, 64 11, 67 12" stroke="#2e7d32" strokeWidth="0.8" fill="none" />
      {/* Bottom indent */}
      <path d="M44 90 C46 86, 54 86, 56 90" stroke="#1b4332" strokeWidth="1.5" fill="none" />
      {/* Top indent */}
      <path d="M43 28 C46 32, 54 32, 57 28" stroke="#1b4332" strokeWidth="1.5" fill="none" />
    </svg>
  );
}
