// Escudo vectorial provisorio, inspirado en el del club.
// Reemplazar por el archivo oficial en alta resolución cuando el club lo envíe.
export function Escudo({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      role="img"
      aria-label="Escudo del Club Atlético Compañía General"
    >
      <defs>
        <path id="arcoSup" d="M 34 100 A 66 66 0 0 1 166 100" />
        <path id="arcoInf" d="M 30 100 A 70 70 0 0 0 170 100" />
      </defs>
      <circle cx="100" cy="100" r="98" fill="#123a2c" />
      <circle cx="100" cy="100" r="90" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.5" />
      <text fill="#fff" fontSize="17" fontWeight="700" letterSpacing="3" fontFamily="var(--font-oswald), sans-serif">
        <textPath href="#arcoSup" startOffset="50%" textAnchor="middle">
          CLUB ATLÉTICO
        </textPath>
      </text>
      <text fill="#fff" fontSize="17" fontWeight="700" letterSpacing="3" fontFamily="var(--font-oswald), sans-serif">
        <textPath href="#arcoInf" startOffset="50%" textAnchor="middle" dominantBaseline="hanging">
          COMPAÑÍA GENERAL
        </textPath>
      </text>
      <circle cx="28" cy="100" r="3" fill="#fff" />
      <circle cx="172" cy="100" r="3" fill="#fff" />
      <path
        d="M70 62 H130 V112 Q130 136 100 146 Q70 136 70 112 Z"
        fill="none"
        stroke="#fff"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <line x1="70" y1="102" x2="130" y2="102" stroke="#fff" strokeWidth="4" />
      <text x="100" y="93" fill="#fff" fontSize="26" fontWeight="700" textAnchor="middle" fontFamily="var(--font-oswald), sans-serif">
        CA
      </text>
      <text x="100" y="130" fill="#fff" fontSize="26" fontWeight="700" textAnchor="middle" fontFamily="var(--font-oswald), sans-serif">
        CG
      </text>
    </svg>
  );
}
