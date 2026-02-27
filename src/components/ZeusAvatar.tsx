import { motion, type TargetAndTransition } from "framer-motion";

export type AvatarState = "idle" | "thinking" | "speaking" | "happy" | "confused";

const stateColors: Record<AvatarState, string> = {
  idle: "hsl(var(--zeus-gold))",
  thinking: "hsl(var(--zeus-gold) / 0.6)",
  speaking: "hsl(var(--zeus-gold))",
  happy: "hsl(120, 60%, 55%)",
  confused: "hsl(30, 80%, 60%)",
};

const eyeVariants: Record<AvatarState, TargetAndTransition> = {
  idle: { scaleY: 1 },
  thinking: { scaleY: 0.3 },
  speaking: { scaleY: 1 },
  happy: { scaleY: 0.5 },
  confused: { scaleY: 1.2, rotate: 5 },
};

const ZeusAvatar = ({
  state = "idle",
  size = 48,
}: {
  state?: AvatarState;
  size?: number;
}) => {
  const r = size / 2;
  const isThinking = state === "thinking";

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="drop-shadow-lg"
      animate={
        isThinking
          ? { rotate: [0, -3, 3, -3, 0] }
          : state === "speaking"
          ? { scale: [1, 1.04, 1] }
          : state === "happy"
          ? { y: [0, -2, 0] }
          : {}
      }
      transition={{
        repeat: Infinity,
        duration: isThinking ? 1.2 : state === "speaking" ? 0.6 : 1.5,
        ease: "easeInOut",
      }}
    >
      {/* Glow */}
      <defs>
        <radialGradient id="zeus-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={stateColors[state]} stopOpacity={0.25} />
          <stop offset="100%" stopColor={stateColors[state]} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={r} cy={r} r={r} fill="url(#zeus-glow)" />

      {/* Head */}
      <circle cx={r} cy={r} r={r * 0.7} fill="hsl(var(--zeus-dark))" stroke={stateColors[state]} strokeWidth={2} />

      {/* Lightning bolt (Z) */}
      <motion.path
        d={`M${r - 5} ${r - 8} L${r + 2} ${r - 2} L${r - 2} ${r + 2} L${r + 5} ${r + 8}`}
        fill="none"
        stroke={stateColors[state]}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        animate={
          state === "speaking"
            ? { opacity: [1, 0.5, 1] }
            : state === "happy"
            ? { scale: [1, 1.2, 1] }
            : {}
        }
        transition={{ repeat: Infinity, duration: 0.8 }}
      />

      {/* Left eye */}
      <motion.ellipse
        cx={r - 7}
        cy={r - 4}
        rx={2}
        ry={2.5}
        fill={stateColors[state]}
        animate={eyeVariants[state]}
        transition={{ duration: 0.3 }}
      />

      {/* Right eye */}
      <motion.ellipse
        cx={r + 7}
        cy={r - 4}
        rx={2}
        ry={2.5}
        fill={stateColors[state]}
        animate={eyeVariants[state]}
        transition={{ duration: 0.3 }}
      />

      {/* Mouth */}
      {state === "happy" ? (
        <path
          d={`M${r - 5} ${r + 6} Q${r} ${r + 12} ${r + 5} ${r + 6}`}
          fill="none"
          stroke={stateColors[state]}
          strokeWidth={1.5}
          strokeLinecap="round"
        />
      ) : state === "confused" ? (
        <path
          d={`M${r - 4} ${r + 7} Q${r} ${r + 5} ${r + 4} ${r + 8}`}
          fill="none"
          stroke={stateColors[state]}
          strokeWidth={1.5}
          strokeLinecap="round"
        />
      ) : (
        <line
          x1={r - 4}
          y1={r + 7}
          x2={r + 4}
          y2={r + 7}
          stroke={stateColors[state]}
          strokeWidth={1.5}
          strokeLinecap="round"
        />
      )}
    </motion.svg>
  );
};

export default ZeusAvatar;
