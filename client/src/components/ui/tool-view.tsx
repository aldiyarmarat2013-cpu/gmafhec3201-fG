import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Loader2, Shield, Activity } from "lucide-react";
import { Button } from "./button";
import { Input } from "./input";
import { JsonDisplay } from "./json-display";
import { ScoreGauge } from "./score-gauge";
import { useT } from "@/hooks/use-language";

interface ToolViewProps {
  title: string;
  description: string;
  placeholder: string;
  icon: React.ElementType;
  mutation: any; // The TanStack mutation object
  extractScore?: (data: any) => { score: number; label: string; invert?: boolean } | null;
  renderCustomVisual?: (data: any) => React.ReactNode;
}

export function ToolView({ 
  title, 
  description, 
  placeholder, 
  icon: Icon,
  mutation,
  extractScore,
  renderCustomVisual
}: ToolViewProps) {
  const [query, setQuery] = useState("");
  const t = useT();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    mutation.mutate(query);
  };

  const scoreData = mutation.data && extractScore ? extractScore(mutation.data) : null;

  return (
    <div className="max-w-5xl mx-auto w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl border border-primary/20 mb-4">
          <Icon className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">{title}</h1>
        <p className="text-muted-foreground text-lg max-w-2xl">{description}</p>
      </div>

      {/* Search Input */}
      <form onSubmit={handleSubmit} className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-primary/30 to-blue-500/30 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-500"></div>
        <div className="relative flex items-center bg-card border-2 border-border focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10 rounded-xl overflow-hidden transition-all shadow-lg">
          <div className="pl-4 text-muted-foreground">
            <Search className="w-5 h-5" />
          </div>
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="flex-1 border-0 bg-transparent py-6 md:text-lg focus-visible:ring-0 px-4 placeholder:text-muted-foreground/50 font-mono"
            disabled={mutation.isPending}
          />
          <div className="pr-2">
            <Button 
              type="submit" 
              disabled={mutation.isPending || !query.trim()}
              className="bg-primary hover:bg-primary/80 text-primary-foreground font-bold px-8 rounded-lg shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)] transition-all"
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {t("tool.analyzing", "АНАЛИЗ...")}
                </>
              ) : (
                t("tool.execute", "ЗАПУСТИТЬ")
              )}
            </Button>
          </div>
        </div>
      </form>

      {/* Results Area */}
      <div className="min-h-[400px]">
        <AnimatePresence mode="wait">
          {mutation.isIdle && (
            <motion.div 
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20 text-muted-foreground/50 border border-dashed border-border/50 rounded-2xl bg-secondary/10"
            >
              <Activity className="w-12 h-12 mb-4 opacity-20" />
              <p className="font-mono text-sm tracking-widest uppercase">
                {t("tool.idle", "Система готова / Ожидание ввода")}
              </p>
            </motion.div>
          )}

          {mutation.isPending && (
            <motion.div 
              key="loading"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center justify-center py-20 border border-border rounded-2xl bg-secondary/20"
            >
              <div className="relative">
                <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                <Shield className="w-6 h-6 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
              </div>
              <p className="mt-6 font-mono text-primary neon-text tracking-widest text-sm">
                {t("tool.loading", "УСТАНОВКА СОЕДИНЕНИЯ...")}
              </p>
            </motion.div>
          )}

          {mutation.isSuccess && mutation.data && (
            <motion.div 
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Visual Components (Scores, Maps, etc.) */}
              {(scoreData || renderCustomVisual) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  {scoreData && (
                    <div className="bg-card border border-border rounded-2xl p-6 shadow-lg relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-10 -mt-10"></div>
                      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <Activity className="w-5 h-5 text-primary" />
                        {t("tool.threatAnalysis", "Анализ риска")}
                      </h3>
                      <ScoreGauge 
                        score={scoreData.score} 
                        label={scoreData.label} 
                        invert={scoreData.invert} 
                      />
                    </div>
                  )}
                  {renderCustomVisual && (
                    <div className={scoreData ? "md:col-span-1" : "md:col-span-2"}>
                      {renderCustomVisual(mutation.data)}
                    </div>
                  )}
                </div>
              )}

              {/* Подробные данные */}
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-muted-foreground flex items-center gap-2 pl-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary/80"></div>
                  {t("tool.resultDetails", "Подробности результата")}
                </h3>
                <div className="rounded-xl border border-border/60 bg-card/40 shadow-sm overflow-hidden">
                  <JsonDisplay data={mutation.data} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
