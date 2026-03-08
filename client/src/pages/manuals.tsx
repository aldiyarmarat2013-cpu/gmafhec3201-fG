import { useEffect, useState } from "react";
import { BookOpen, FileText, FileType, Eye, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useT } from "@/hooks/use-language";

interface ManualFile {
  name: string;
  url: string;
  size?: number;
}

const isTextFile = (name: string) => {
  const lower = name.toLowerCase();
  return lower.endsWith(".txt") || lower.endsWith(".md");
};

export default function ManualsPage() {
  const t = useT();
  const [manuals, setManuals] = useState<ManualFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewContent, setViewContent] = useState<{ name: string; text: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/manuals");
        if (!res.ok) {
          throw new Error("Failed to load manuals");
        }
        const data = (await res.json()) as ManualFile[];
        if (!cancelled) {
          setManuals(data);
        }
      } catch {
        if (!cancelled) {
          setManuals([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const formatSize = (size?: number) => {
    if (!size || size <= 0) return "";
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getIcon = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.endsWith(".txt") || lower.endsWith(".md")) return FileText;
    return FileType;
  };

  const handleViewTxt = async (manual: ManualFile) => {
    if (!isTextFile(manual.name)) {
      window.open(manual.url, "_blank");
      return;
    }
    try {
      const res = await fetch(manual.url);
      const text = await res.text();
      setViewContent({ name: manual.name, text });
    } catch {
      window.open(manual.url, "_blank");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="space-y-2">
        <div className="inline-flex items-center justify-center p-3 bg-secondary rounded-2xl border border-border mb-4">
          <BookOpen className="w-8 h-8 text-foreground" />
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
          {t("manuals.title", "Мануалы и гайды")}
        </h1>
        <p className="text-muted-foreground text-lg">
          {t(
            "manuals.subtitle",
            "Локальные мануалы, хранящиеся на вашем компьютере.",
          )}
        </p>
      </div>

      {loading ? (
        <Card className="bg-card/50 backdrop-blur-sm border-dashed border-border/60">
          <CardContent className="py-10 flex items-center justify-center text-sm text-muted-foreground">
            Загрузка списка мануалов...
          </CardContent>
        </Card>
      ) : manuals.length === 0 ? (
        <Card className="bg-card/50 backdrop-blur-sm border-dashed border-border/60">
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            {t(
              "manuals.empty",
              "В папке «МАНУАЛЫ» не найдено файлов.",
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {manuals.map((manual) => {
            const Icon = getIcon(manual.name);
            return (
              <Card
                key={manual.name}
                className="bg-card/60 backdrop-blur-sm border-border/60 flex flex-col md:flex-row md:items-center justify-between"
              >
                <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
                  <div className="p-3 rounded-xl bg-secondary/60 border border-border/70">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-base md:text-lg">
                      {manual.name}
                    </CardTitle>
                    <CardDescription className="text-xs md:text-sm mt-1">
                      {formatSize(manual.size) &&
                        `${t("manuals.size", "Размер")}: ${formatSize(manual.size)}`}
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="pt-0 md:pt-4 md:pr-6 flex flex-wrap gap-2">
                  {isTextFile(manual.name) ? (
                    <Button
                      variant="outline"
                      className="mt-2 md:mt-0 gap-2"
                      onClick={() => handleViewTxt(manual)}
                    >
                      <Eye className="w-4 h-4" />
                      {t("manuals.view", "Просмотр")}
                    </Button>
                  ) : null}
                  <Button
                    variant="outline"
                    className="mt-2 md:mt-0 gap-2"
                    onClick={() => window.open(manual.url, "_blank")}
                  >
                    <ExternalLink className="w-4 h-4" />
                    {t("manuals.open", "Открыть")}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={!!viewContent} onOpenChange={(open) => !open && setViewContent(null)}>
        <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              {viewContent?.name}
            </DialogTitle>
          </DialogHeader>
          <ScrollArea className="flex-1 min-h-[400px] rounded-lg border border-border bg-muted/30 p-4">
            <pre className="text-sm font-mono whitespace-pre-wrap break-words text-foreground">
              {viewContent?.text}
            </pre>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}


