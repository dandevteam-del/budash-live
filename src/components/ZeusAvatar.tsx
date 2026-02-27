import { motion } from "framer-motion";
import zeusVideo from "@/assets/zeus-avatar-animated.mp4";
import zeusImg from "@/assets/zeus-avatar.png";

export type AvatarState = "idle" | "thinking" | "speaking" | "happy" | "confused";

const ZeusAvatar = ({
  state = "idle",
  size = 48,
}: {
  state?: AvatarState;
  size?: number;
}) => {
  return (
    <motion.div
      className="relative"
      style={{ width: size, height: size }}
      animate={{
        y: [0, -2, 0],
        ...(state === "thinking"
          ? { rotate: [0, -3, 3, -3, 0] }
          : state === "speaking"
          ? { scale: [1, 1.06, 1] }
          : state === "happy"
          ? { y: [0, -4, 0] }
          : state === "confused"
          ? { rotate: [0, -5, 5, 0] }
          : {}),
      }}
      transition={{
        repeat: Infinity,
        duration: 2,
        ease: "easeInOut",
      }}
    >
      <video
        src={zeusVideo}
        poster={zeusImg}
        autoPlay
        muted
        loop
        playsInline
        className="w-full h-full object-contain"
        draggable={false}
      />
    </motion.div>
  );
};

export default ZeusAvatar;
