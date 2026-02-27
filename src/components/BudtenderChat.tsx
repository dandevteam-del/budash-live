import { useState, useRef, useEffect, useCallback } from "react";
import { X, Send, Sparkles, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { streamBudtender } from "@/lib/budtender-stream";
import ZeusAvatar, { type AvatarState } from "./ZeusAvatar";

type Msg = { role: "user" | "assistant"; content: string };

const WELCOME =
  "Hey! ⚡ I'm **Zeus**, your AI Budtender at The Heirloom Collective. Ask me about strains, products, deals, or anything cannabis-related. How can I help you today?";

const QUICK_QUESTIONS = [
  "What's good for relaxation?",
  "Tell me about Mix N Match",
  "Best strain for creativity?",
  "What's High TAC?",
];

const BudtenderChat = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", content: WELCOME },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [avatarState, setAvatarState] = useState<AvatarState>("idle");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  const send = useCallback(
    async (text: string) => {
      if (!text.trim() || isLoading) return;
      const userMsg: Msg = { role: "user", content: text.trim() };
      const newMessages = [...messages, userMsg];
      setMessages(newMessages);
      setInput("");
      setIsLoading(true);
      setAvatarState("thinking");

      let assistantSoFar = "";
      let firstChunkReceived = false;

      const upsert = (chunk: string) => {
        if (!firstChunkReceived) {
          firstChunkReceived = true;
          setAvatarState("speaking");
        }
        assistantSoFar += chunk;
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          if (last?.role === "assistant" && last.content !== WELCOME && prev.length > newMessages.length) {
            return prev.map((m, i) =>
              i === prev.length - 1 ? { ...m, content: assistantSoFar } : m
            );
          }
          return [...prev, { role: "assistant", content: assistantSoFar }];
        });
      };

      try {
        await streamBudtender({
          messages: newMessages.filter((m) => m !== messages[0]),
          onDelta: upsert,
          onDone: () => {
            setIsLoading(false);
            setAvatarState("happy");
            setTimeout(() => setAvatarState("idle"), 2000);
          },
          onError: (err) => {
            setMessages((prev) => [
              ...prev,
              { role: "assistant", content: `Sorry, something went wrong: ${err}` },
            ]);
            setIsLoading(false);
            setAvatarState("confused");
            setTimeout(() => setAvatarState("idle"), 3000);
          },
        });
      } catch {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "Sorry, I'm having trouble connecting. Please try again." },
        ]);
        setIsLoading(false);
        setAvatarState("confused");
        setTimeout(() => setAvatarState("idle"), 3000);
      }
    },
    [isLoading, messages]
  );

  const showQuickReplies = messages.length === 1;

  return (
    <>
      {/* Floating Avatar Button */}
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-6 right-6 z-50 group"
            aria-label="Open Zeus AI Budtender"
          >
            {/* Outer glow ring */}
            <motion.div
              className="absolute inset-0 rounded-full"
              style={{
                background: "radial-gradient(circle, hsl(var(--zeus-gold) / 0.3) 0%, transparent 70%)",
              }}
              animate={{ scale: [1, 1.4, 1], opacity: [0.5, 0.2, 0.5] }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            />
            <div className="relative w-16 h-16 rounded-full bg-zeus-dark border-2 border-zeus-gold/50 flex items-center justify-center shadow-[0_0_24px_hsl(var(--zeus-gold)/0.3)] group-hover:shadow-[0_0_32px_hsl(var(--zeus-gold)/0.5)] transition-shadow">
              <ZeusAvatar state={avatarState} size={40} />
            </div>
            {/* Label */}
            <motion.span
              className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold uppercase tracking-widest text-zeus-gold bg-zeus-dark/90 border border-zeus-gold/30 px-3 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Ask Zeus ⚡
            </motion.span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.9 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed bottom-6 right-6 z-50 w-[400px] max-w-[calc(100vw-2rem)] h-[600px] max-h-[calc(100vh-6rem)] flex flex-col overflow-hidden rounded-2xl border border-zeus-gold/20 shadow-[0_8px_40px_hsl(var(--zeus-gold)/0.15)]"
            style={{ background: "hsl(var(--zeus-panel))" }}
          >
            {/* Header */}
            <div className="relative px-5 py-4 flex items-center justify-between shrink-0 border-b border-zeus-gold/10">
              <div className="absolute inset-0 bg-gradient-to-r from-zeus-gold/5 to-transparent" />
              <div className="relative flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-zeus-dark border border-zeus-gold/30 flex items-center justify-center">
                  <ZeusAvatar state={avatarState} size={28} />
                </div>
                <div>
                  <h3
                    className="text-zeus-gold text-sm font-bold uppercase tracking-wider flex items-center gap-1.5"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Zeus
                    <Sparkles className="w-3 h-3" />
                  </h3>
                  <p className="text-zeus-muted text-[10px] uppercase tracking-wider">
                    {avatarState === "thinking"
                      ? "Thinking..."
                      : avatarState === "speaking"
                      ? "Typing..."
                      : "AI Budtender"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="relative text-zeus-muted hover:text-zeus-gold transition-colors p-1"
              >
                <ChevronDown className="w-5 h-5" />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.role === "assistant" && (
                    <div className="w-6 h-6 rounded-full bg-zeus-dark border border-zeus-gold/20 flex items-center justify-center shrink-0 mt-1 mr-2">
                      <ZeusAvatar state={i === messages.length - 1 ? avatarState : "idle"} size={18} />
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-zeus-gold text-zeus-dark font-medium rounded-br-md"
                        : "bg-zeus-bubble text-zeus-text rounded-bl-md"
                    }`}
                  >
                    {msg.role === "assistant" ? (
                      <div className="prose prose-sm prose-invert max-w-none [&_p]:mb-1.5 [&_p:last-child]:mb-0 [&_ul]:mb-1.5 [&_li]:mb-0.5 [&_strong]:text-zeus-gold [&_a]:text-zeus-gold">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    ) : (
                      msg.content
                    )}
                  </div>
                </motion.div>
              ))}

              {/* Thinking indicator */}
              {isLoading && messages[messages.length - 1]?.role === "user" && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-start gap-2"
                >
                  <div className="w-6 h-6 rounded-full bg-zeus-dark border border-zeus-gold/20 flex items-center justify-center shrink-0 mt-1">
                    <ZeusAvatar state="thinking" size={18} />
                  </div>
                  <div className="bg-zeus-bubble rounded-2xl rounded-bl-md px-4 py-3">
                    <span className="inline-flex gap-1 text-zeus-gold">
                      <motion.span
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ repeat: Infinity, duration: 1.2, delay: 0 }}
                      >
                        ⚡
                      </motion.span>
                      <motion.span
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ repeat: Infinity, duration: 1.2, delay: 0.2 }}
                      >
                        ⚡
                      </motion.span>
                      <motion.span
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ repeat: Infinity, duration: 1.2, delay: 0.4 }}
                      >
                        ⚡
                      </motion.span>
                    </span>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Quick replies */}
            <AnimatePresence>
              {showQuickReplies && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="px-4 pb-2 flex flex-wrap gap-1.5 shrink-0"
                >
                  {QUICK_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      onClick={() => send(q)}
                      className="text-[11px] bg-zeus-gold/10 text-zeus-gold hover:bg-zeus-gold/20 border border-zeus-gold/20 rounded-full px-3 py-1.5 transition-colors uppercase tracking-wider font-medium"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {q}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="px-4 py-3 border-t border-zeus-gold/10 flex items-center gap-2 shrink-0"
              style={{ background: "hsl(var(--zeus-input-bg))" }}
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Zeus anything..."
                disabled={isLoading}
                className="flex-1 bg-transparent text-zeus-text text-sm rounded-lg px-3 py-2.5 outline-none placeholder:text-zeus-muted/50 focus:ring-0"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="bg-zeus-gold text-zeus-dark w-10 h-10 rounded-xl flex items-center justify-center hover:brightness-110 transition-all disabled:opacity-30 disabled:hover:brightness-100"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default BudtenderChat;
