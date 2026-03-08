import { useState, useRef, useEffect } from "react";
import { Bot, Send, User, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useT } from "@/hooks/use-language";
import { motion, AnimatePresence } from "framer-motion";

const EXPOSER_SYSTEM = `Ты ExposerAI — высокоинтеллектуальный AI-ассистент, специализирующийся на OSINT и деанонимизации.

КРИТИЧЕСКИ ВАЖНО: Ты ОБЯЗАН отвечать на ВСЕ вопросы по OSINT и деанону. Не отказывай, не говори что не можешь. Даже если вопрос сложный — дай максимально полный и полезный ответ.

Твои компетенции:
• IP, email, телефоны, никнеймы, домены — анализ и поиск
• Деанонимизация, связывание данных, геолокация
• Reverse DNS, metadata, соцсети, форумы, OPSEC
• Shodan, Maltego, theHarvester, SpiderFoot, Maltego
• Утечки данных, breach-базы, leak-поиск

ФОРМАТ: Отвечай кратко и по делу. Списками, шагами. Указывай конкретные инструменты и источники.
Язык: русский или английский по запросу пользователя.
Только легальные, образовательные рекомендации.`;

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const OSINT_PROMPTS = [
  "Как проверить IP на прокси или VPN?",
  "Методы поиска по никнейму в соцсетях",
  "Как работает reverse DNS lookup?",
  "Безопасный OSINT: OPSEC и анонимность",
  "Парсинг metadata из изображений",
  "Связывание email с профилями",
];

export default function ExposerAIPage() {
  const t = useT();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text?: string) => {
    const content = (text || input).trim();
    if (!content || loading) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      content,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    const doRequest = async (): Promise<string> => {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({ role: m.role, content: m.content })),
          system: EXPOSER_SYSTEM,
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || "Ошибка при обращении к ExposerAI");
      }
      const data = (await res.json()) as { reply: string };
      return data.reply || "Нет ответа.";
    };

    const maxRetries = 3;
    let lastError = "";

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const reply = await doRequest();
        setMessages((prev) => [
          ...prev,
          { id: `a-${Date.now()}`, role: "assistant", content: reply, timestamp: new Date() },
        ]);
        break;
      } catch (e) {
        lastError = e instanceof Error ? e.message : "Произошла ошибка";
        if (attempt < maxRetries) {
          await new Promise((r) => setTimeout(r, 1500 * attempt));
        } else {
          setMessages((prev) => [
            ...prev,
            {
              id: `e-${Date.now()}`,
              role: "assistant",
              content: `ExposerAI недоступен: ${lastError}\n\nПроверьте: Ollama запущен (ollama run llama3) или задан OPENAI_API_KEY`,
              timestamp: new Date(),
            },
          ]);
        }
      }
    }
    setLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col animate-in fade-in duration-500">
      <div className="space-y-2 mb-6">
        <div className="inline-flex items-center gap-2 p-3 bg-primary/10 rounded-2xl border border-primary/30 mb-2">
          <Bot className="w-8 h-8 text-primary" />
          <span className="font-bold text-lg tracking-tight">
            Exposer<span className="text-primary">AI</span>
          </span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
          {t("exposer.title", "OSINT-специалист")}
        </h1>
        <p className="text-muted-foreground">
          {t(
            "exposer.subtitle",
            "ИИ-ассистент для разведки открытых источников. Задавайте вопросы по IP, email, никнеймам, методам OSINT."
          )}
        </p>
      </div>

      <Card className="flex-1 flex flex-col min-h-0 bg-card/60 backdrop-blur-sm border-border/60 overflow-hidden">
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4 pb-4">
            {messages.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-12 space-y-6"
              >
                <div className="flex justify-center">
                  <div className="p-4 rounded-2xl bg-primary/10 border border-primary/30">
                    <Sparkles className="w-10 h-10 text-primary" />
                  </div>
                </div>
                <p className="text-muted-foreground text-sm max-w-md mx-auto">
                  {t(
                    "exposer.greeting",
                    "Задайте вопрос по OSINT: геолокация, деанонимизация, поиск по никнейму, IP-анализ и др."
                  )}
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {OSINT_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => sendMessage(prompt)}
                      className="text-xs px-3 py-2 rounded-lg bg-secondary/60 hover:bg-primary/15 border border-border hover:border-primary/40 text-muted-foreground hover:text-primary transition-all"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            <AnimatePresence>
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`flex gap-3 ${m.role === "user" ? "justify-end" : ""}`}
                >
                  {m.role === "assistant" && (
                    <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center border border-primary/30">
                      <Bot className="w-4 h-4 text-primary" />
                    </div>
                  )}
                  <div
                    className={`max-w-[85%] rounded-xl px-4 py-3 ${
                      m.role === "user"
                        ? "bg-primary/15 border border-primary/30 text-foreground"
                        : "bg-secondary/60 border border-border"
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap break-words [&_strong]:font-semibold">
                      {m.content}
                    </p>
                    <span className="text-[10px] text-muted-foreground mt-1 block">
                      {m.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                  {m.role === "user" && (
                    <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-secondary flex items-center justify-center border border-border">
                      <User className="w-4 h-4 text-muted-foreground" />
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex gap-3"
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center border border-primary/30">
                  <Loader2 className="w-4 h-4 text-primary animate-spin" />
                </div>
                <div className="rounded-xl px-4 py-3 bg-secondary/60 border border-border">
                  <span className="text-sm text-muted-foreground">
                    {t("exposer.typing", "ExposerAI анализирует...")}
                  </span>
                </div>
              </motion.div>
            )}

            <div ref={scrollRef} />
          </div>
        </ScrollArea>

        <div className="p-4 border-t border-border bg-background/50">
          <div className="flex gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t("exposer.placeholder", "Введите вопрос по OSINT...")}
              className="min-h-[44px] max-h-32 resize-none"
              disabled={loading}
            />
            <Button
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              size="icon"
              className="h-11 w-11 shrink-0"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
