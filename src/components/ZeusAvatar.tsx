import { motion, useMotionValue, useTransform, useSpring, type TargetAndTransition } from "framer-motion";
import { useState, useEffect, useCallback, useRef } from "react";
import zeusVideo from "@/assets/zeus-avatar-animated.mp4";
import zeusImg from "@/assets/zeus-avatar.png";

export type AvatarState = "idle" | "thinking" | "speaking" | "happy" | "confused";

type MouseAction =
  | "idle"
  | "follow"
  | "wave"
  | "bounce"
  | "spin"
  | "peek"
  | "shake"
  | "dance"
  | "shrink"
  | "glow";

const ZeusAvatar = ({
  state = "idle",
  size = 48,
}: {
  state?: AvatarState;
  size?: number;
}) => {
  const [mouseAction, setMouseAction] = useState<MouseAction>("idle");
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const lastMoveTime = useRef(Date.now());
  const idleTimer = useRef<ReturnType<typeof setTimeout>>();
  const speedRef = useRef(0);
  const lastPos = useRef({ x: 0, y: 0 });
  const clickCount = useRef(0);
  const clickTimer = useRef<ReturnType<typeof setTimeout>>();

  const springX = useSpring(useTransform(mouseX, [-500, 500], [-8, 8]), {
    stiffness: 150,
    damping: 15,
  });
  const springY = useSpring(useTransform(mouseY, [-500, 500], [-8, 8]), {
    stiffness: 150,
    damping: 15,
  });

  const determineAction = useCallback(
    (mx: number, my: number, speed: number) => {
      if (state === "thinking") return;
      if (state === "speaking") return;

      // Fast mouse = shake
      if (speed > 80) {
        setMouseAction("shake");
        return;
      }

      // Very fast = spin
      if (speed > 50) {
        setMouseAction("spin");
        return;
      }

      // Mouse near = follow
      const el = containerRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.sqrt((mx - cx) ** 2 + (my - cy) ** 2);

        if (dist < 100) {
          setMouseAction("peek");
          return;
        }
        if (dist < 250) {
          setMouseAction("follow");
          return;
        }
      }

      setMouseAction("idle");
    },
    [state]
  );

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      const dt = now - lastMoveTime.current;
      const dx = e.clientX - lastPos.current.x;
      const dy = e.clientY - lastPos.current.y;
      speedRef.current = dt > 0 ? Math.sqrt(dx * dx + dy * dy) / (dt / 16) : 0;

      lastPos.current = { x: e.clientX, y: e.clientY };
      lastMoveTime.current = now;

      const el = containerRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        mouseX.set(e.clientX - cx);
        mouseY.set(e.clientY - cy);
      }

      determineAction(e.clientX, e.clientY, speedRef.current);

      // Reset idle timer
      if (idleTimer.current) clearTimeout(idleTimer.current);
      idleTimer.current = setTimeout(() => {
        if (state !== "thinking" && state !== "speaking") {
          setMouseAction("idle");
        }
      }, 2000);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (idleTimer.current) clearTimeout(idleTimer.current);
    };
  }, [mouseX, mouseY, determineAction, state]);

  // Override with budtender states
  useEffect(() => {
    if (state === "thinking") setMouseAction("bounce");
    else if (state === "speaking") setMouseAction("dance");
    else if (state === "happy") setMouseAction("wave");
    else if (state === "confused") setMouseAction("shake");
  }, [state]);

  const handleClick = () => {
    clickCount.current += 1;
    if (clickTimer.current) clearTimeout(clickTimer.current);

    if (clickCount.current >= 3) {
      setMouseAction("spin");
      clickCount.current = 0;
      setTimeout(() => setMouseAction("wave" as MouseAction), 1500);
      return;
    }

    clickTimer.current = setTimeout(() => {
      clickCount.current = 0;
    }, 600);

    // Single click cycles: wave -> bounce -> dance -> glow -> shrink
    const clickActions: MouseAction[] = ["wave", "bounce", "dance", "glow", "shrink"];
    const current = clickActions.indexOf(mouseAction);
    const next = clickActions[(current + 1) % clickActions.length];
    setMouseAction(next);

    setTimeout(() => {
      if (state !== "thinking" && state !== "speaking") {
        setMouseAction("idle");
      }
    }, 2000);
  };

  const getAnimation = (): TargetAndTransition => {
    switch (mouseAction) {
      case "follow":
        return { x: springX.get(), y: springY.get() };
      case "wave":
        return { rotate: [0, 14, -14, 14, -14, 0], y: [0, -2, 0] };
      case "bounce":
        return { y: [0, -10, 0, -6, 0, -3, 0], scale: [1, 1.05, 0.97, 1.03, 1] };
      case "spin":
        return { rotate: [0, 360], scale: [1, 0.9, 1] };
      case "peek":
        return { scale: [1, 1.15, 1.1], y: [0, -4, -2] };
      case "shake":
        return { x: [0, -6, 6, -4, 4, -2, 2, 0], rotate: [0, -3, 3, -2, 2, 0] };
      case "dance":
        return { y: [0, -6, 0, -6, 0], x: [0, 3, -3, 3, 0], rotate: [0, 5, -5, 5, 0] };
      case "shrink":
        return { scale: [1, 0.7, 1.1, 1], rotate: [0, -10, 10, 0] };
      case "glow":
        return { scale: [1, 1.2, 1, 1.2, 1], filter: ["brightness(1)", "brightness(1.5)", "brightness(1)", "brightness(1.5)", "brightness(1)"] };
      case "idle":
      default:
        return { y: [0, -3, 0], rotate: [0, 1, -1, 0] };
    }
  };

  const getDuration = (): number => {
    switch (mouseAction) {
      case "wave": return 0.8;
      case "bounce": return 0.7;
      case "spin": return 0.6;
      case "peek": return 0.5;
      case "shake": return 0.4;
      case "dance": return 1;
      case "shrink": return 0.6;
      case "glow": return 1.2;
      case "follow": return 0.3;
      default: return 2.5;
    }
  };

  return (
    <motion.div
      ref={containerRef}
      className="relative cursor-pointer"
      style={{ width: size, height: size }}
      animate={getAnimation()}
      transition={{
        repeat: mouseAction === "idle" || mouseAction === "dance" || mouseAction === "glow" ? Infinity : 0,
        duration: getDuration(),
        ease: "easeInOut",
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
      whileTap={{ scale: 0.85 }}
    >
      <video
        src={zeusVideo}
        poster={zeusImg}
        autoPlay
        muted
        loop
        playsInline
        className="w-full h-full object-contain pointer-events-none"
        draggable={false}
        style={{
          filter: isHovered ? "drop-shadow(0 0 8px hsl(43 90% 60% / 0.6))" : "none",
          transition: "filter 0.3s ease",
        }}
      />
    </motion.div>
  );
};

export default ZeusAvatar;
