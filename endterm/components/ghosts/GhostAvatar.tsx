/** Every ghost gets its own portrait drawn from its attributes: no image files. */
import type { Ghost } from "@/lib/types";

const COLORS: Record<Ghost["type"], string> = {
  poltergeist: "#ff7ac3",
  spirit: "#bfe9ff",
  phantom: "#a78bfa",
  banshee: "#ffb59e",
  domovoi: "#ffd98a",
  glitch: "#8dffb5",
};

const BODIES = [
  "M60 12C34 12 22 34 22 60v46l13-10 12 10 13-10 13 10 12-10 13 10V60C98 34 86 12 60 12Z",
  "M60 12C36 12 24 32 24 58c0 22-6 34-12 46 20 4 30-2 36-8 4 10 14 14 26 12-8-4-8-10-6-14 12 8 26 8 38 2-12-8-10-22-10-38C96 32 84 12 60 12Z",
  "M60 10C32 10 24 36 26 62c1 18-4 30-8 40 10 0 15-4 19-9 2 8 8 14 14 16 0-6 3-11 9-13 6 2 9 7 9 13 6-2 12-8 14-16 4 5 9 9 19 9-4-10-9-22-8-40C96 36 88 10 60 10Z",
];

function Eyes({ temperament }: { temperament: Ghost["temperament"] }) {
  const ink = "#140d26";
  switch (temperament) {
    case "grumpy":
      return (
        <g stroke={ink} strokeWidth="5" strokeLinecap="round">
          <path d="M40 46l14 6M80 46l-14 6" />
          <path d="M46 60v3M74 60v3M50 80q10-8 20 0" fill="none" />
        </g>
      );
    case "dramatic":
      return (
        <g fill={ink}>
          <ellipse cx="46" cy="54" rx="8" ry="11" />
          <ellipse cx="74" cy="54" rx="8" ry="11" />
          <ellipse cx="60" cy="80" rx="9" ry="13" />
        </g>
      );
    case "shy":
      return (
        <g>
          <circle cx="48" cy="56" r="5" fill={ink} />
          <circle cx="72" cy="56" r="5" fill={ink} />
          <circle cx="38" cy="68" r="6" fill="#ff6b9d" opacity="0.5" />
          <circle cx="82" cy="68" r="6" fill="#ff6b9d" opacity="0.5" />
          <path d="M55 74h10" stroke={ink} strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case "mischievous":
      return (
        <g stroke={ink} strokeWidth="5" strokeLinecap="round" fill="none">
          <path d="M40 56q7-8 14 0" />
          <circle cx="74" cy="54" r="5" fill={ink} stroke="none" />
          <path d="M46 72q14 16 30-2" />
        </g>
      );
    default:
      return (
        <g fill={ink}>
          <circle cx="47" cy="55" r="6" />
          <circle cx="73" cy="55" r="6" />
          <path d="M48 72q12 10 24 0" stroke={ink} strokeWidth="4" strokeLinecap="round" fill="none" />
        </g>
      );
  }
}

function Hat({ era }: { era: Ghost["era"] }) {
  switch (era) {
    case "ancient":
      return <path d="M36 24 60 2l24 22q-24-8-48 0Z" fill="#ffc857" />;
    case "medieval":
      return <path d="M40 22V6l10 8 10-12 10 12 10-8v16q-20-6-40 0Z" fill="#ffc857" />;
    case "imperial":
      return (
        <g fill="#2b2147">
          <rect x="44" y="0" width="32" height="22" rx="3" />
          <rect x="34" y="19" width="52" height="6" rx="3" />
        </g>
      );
    case "soviet":
      return (
        <g fill="#7a5c48">
          <path d="M36 26q2-22 24-22t24 22q-24-10-48 0Z" />
          <rect x="30" y="20" width="12" height="22" rx="6" />
          <rect x="78" y="20" width="12" height="22" rx="6" />
        </g>
      );
    case "nineties":
      return <path d="M36 24q4-20 26-20 18 0 22 18l22 4q-6 8-24 4-22-12-46-6Z" fill="#ff6b6b" />;
    default:
      return (
        <g fill="none" stroke="#6ecbff" strokeWidth="6" strokeLinecap="round">
          <path d="M28 52C24 2 96 2 92 52" />
          <path d="M28 48v14M92 48v14" strokeWidth="12" />
        </g>
      );
  }
}

interface GhostAvatarProps {
  ghost: Pick<Ghost, "id" | "type" | "temperament" | "era" | "rarity">;
  size?: number;
  className?: string;
}

export function GhostAvatar({ ghost, size = 112, className }: GhostAvatarProps) {
  const color = COLORS[ghost.type];
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden
      focusable="false"
      style={ghost.rarity === "legendary" ? { filter: `drop-shadow(0 0 14px ${color})` } : undefined}
    >
      <path d={BODIES[ghost.id % BODIES.length]} fill={color} opacity="0.93" />
      <Eyes temperament={ghost.temperament} />
      <Hat era={ghost.era} />
    </svg>
  );
}
