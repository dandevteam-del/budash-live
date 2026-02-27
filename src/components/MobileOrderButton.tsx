import { useState, useEffect } from "react";
import { ShoppingBag } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const MobileOrderButton = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.a
          href="#menu"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 md:hidden bg-primary text-primary-foreground px-6 py-3 rounded-full shadow-lg flex items-center gap-2 text-sm font-semibold uppercase tracking-widest hover:opacity-90 transition-opacity"
          style={{ fontFamily: "var(--font-display)" }}
        >
          <ShoppingBag className="w-4 h-4" />
          Order Now
        </motion.a>
      )}
    </AnimatePresence>
  );
};

export default MobileOrderButton;
