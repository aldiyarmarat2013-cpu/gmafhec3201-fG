import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "./button";

export function JsonDisplay({ data }: { data: any }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!data) return null;

  return (
    <div className="relative group rounded-xl overflow-hidden border border-border bg-black/40 backdrop-blur-sm">
      <div className="flex items-center justify-between px-4 py-2 border-b border-border/50 bg-secondary/30">
        <span className="text-xs font-mono text-muted-foreground">Output_Buffer.json</span>
        <Button 
          size="icon" 
          variant="ghost" 
          className="h-6 w-6 text-muted-foreground hover:text-primary transition-colors"
          onClick={handleCopy}
        >
          {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
        </Button>
      </div>
      <div className="p-4 overflow-x-auto custom-scrollbar max-h-[500px] overflow-y-auto">
        <pre className="text-[13px] leading-relaxed font-mono text-primary/90">
          <code>{JSON.stringify(data, null, 2)}</code>
        </pre>
      </div>
    </div>
  );
}
