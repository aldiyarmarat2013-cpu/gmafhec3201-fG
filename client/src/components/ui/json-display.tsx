import { useState } from "react";
import { Check, Copy, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "./button";
import { useT } from "@/hooks/use-language";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

export function JsonDisplay({ data }: { data: any }) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(true);
  const t = useT();

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!data) return null;

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <div className="rounded-lg overflow-hidden bg-muted/20">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-border/50">
          <CollapsibleTrigger asChild>
            <button className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              {open ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              <span className="font-mono">{t("tool.outputFile", "Результат.json")}</span>
            </button>
          </CollapsibleTrigger>
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7 text-muted-foreground hover:text-primary"
            onClick={handleCopy}
          >
            {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
          </Button>
        </div>
        <CollapsibleContent>
          <div className="p-4 overflow-x-auto overflow-y-auto custom-scrollbar max-h-[50vh] min-h-[120px]">
            <pre className="text-[12px] leading-relaxed font-mono text-foreground/90 whitespace-pre-wrap break-words">
              <code>{JSON.stringify(data, null, 2)}</code>
            </pre>
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}
