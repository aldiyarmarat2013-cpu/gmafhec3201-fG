import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ScoreGaugeProps {
  score: number; // 0-100
  label: string;
  invert?: boolean; // If true, 100 is bad (red). If false, 100 is good (green).
}

export function ScoreGauge({ score, label, invert = false }: ScoreGaugeProps) {
  // Normalize score between 0 and 100
  const normalizedScore = Math.max(0, Math.min(100, score));
  
  // Calculate color
  // Green: hsl(142, 76%, 55%)
  // Yellow: hsl(45, 93%, 47%)
  // Red: hsl(0, 84%, 60%)
  
  let colorClass = "bg-primary"; // Default green
  
  const isHighRisk = invert ? normalizedScore > 66 : normalizedScore < 33;
  const isMediumRisk = invert ? (normalizedScore > 33 && normalizedScore <= 66) : (normalizedScore >= 33 && normalizedScore < 66);
  
  if (isHighRisk) {
    colorClass = "bg-destructive";
  } else if (isMediumRisk) {
    colorClass = "bg-yellow-500";
  }

  return (
    <div className="w-full space-y-2">
      <div className="flex justify-between items-center text-sm font-medium">
        <span className="text-muted-foreground uppercase tracking-wider text-xs">{label}</span>
        <span className={cn("font-mono font-bold", 
          isHighRisk ? "text-destructive" : isMediumRisk ? "text-yellow-500" : "text-primary"
        )}>
          {normalizedScore}%
        </span>
      </div>
      <div className="h-3 w-full bg-secondary rounded-full overflow-hidden border border-border">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${normalizedScore}%` }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
          className={cn("h-full rounded-full shadow-[0_0_10px_rgba(0,0,0,0.5)]", colorClass)}
        />
      </div>
    </div>
  );
}
