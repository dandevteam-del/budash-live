import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Minimize2 } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useMerchantAccount } from "@/hooks/useMerchantAccount";
import { streamBudtender } from "@/lib/budtender-stream";

const QUICK_QUESTIONS = [
  "How do I improve my listing?",
  "Create a deal for me",
  "What are my top products?",
  "How do I sync my menu?",
];

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function MerchantAssistant() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm your Buddash AI assistant. I can help you optimize your listing, create deals, analyze your menu, or answer any questions about the platform.",
    },
  ]);
  const [streaming, setStreaming] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const { dispensaryId: merchantDispensaryId } = useMerchantAccount();

  const isDashboard = location.pathname.startsWith("/dashboard");
  if (!isDashboard) return null;

  const dispensaryId = merchantDispensaryId;

  const send = async (text: string) => {
    if (!text.trim() || streaming) return;
    setInput("");
    const userMsg: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setStreaming(true);

    const context = dispensaryId
      ? `[Merchant context: dispensary_id=${dispensaryId}] `
      : "";
    const fullText = context + text;

    let assistantContent = "";
    setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

    try {
      await streamBudtender({
        messages: [...messages, userMsg].map((m) => ({ role: m.role, content: m.content })),
        onDelta: (chunk) => {
          assistantContent += chunk;
          setMessages((prev) => {
            const updated = [...prev];
            updated[updated.length - 1] = {
              role: "assistant",
              content: assistantContent,
            };
            return updated;
          });
        },
        onDone: () => {},
        onError: (err) => { throw new Error(err); },
      });
    } catch {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: "assistant",
          content: "Sorry, I couldn't connect right now. Please try again.",
        };
        return updated;
      });
    } finally {
      setStreaming(false);
    }
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-[#1a1a2e] shadow-lg flex items-center justify-center hover:bg-[#2d2d4e] transition-colors"
        aria-label="Open Merchant Assistant"
      >
        <MessageCircle className="w-6 h-6 text-white" />
      </button>
    );
  }

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 w-80 bg-white rounded-2xl shadow-2xl flex flex-col border border-gray-200 transition-all ${
        minimized ? "h-14" : "h-[480px]"
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#1a1a2e] rounded-t-2xl">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-white text-sm font-medium">Buddash AI</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setMinimized((m) => !m)}
            className="p-1 text-gray-400 hover:text-white transition-colors"
          >
            <Minimize2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setOpen(false)}
            className="p-1 text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {!minimized && (
        <>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 text-sm">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3 py-2 leading-relaxed ${
                    msg.role === "user"
                      ? "bg-[#1a1a2e] text-white"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {msg.content || (
                    <span className="text-gray-400 italic">Thinking...</span>
                  )}
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Quick questions */}
          {messages.length <= 1 && (
            <div className="px-3 pb-2 flex flex-wrap gap-1">
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full px-2 py-1 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="px-3 pb-3 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send(input)}
              placeholder="Ask anything..."
              className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#1a1a2e] transition-colors"
              disabled={streaming}
            />
            <button
              onClick={() => send(input)}
              disabled={streaming || !input.trim()}
              className="p-2 bg-[#1a1a2e] text-white rounded-xl disabled:opacity-40 hover:bg-[#2d2d4e] transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
