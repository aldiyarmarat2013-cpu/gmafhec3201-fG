import { Phone, CheckCircle, XCircle, Globe, Hash } from "lucide-react";
import { ToolView } from "@/components/ui/tool-view";
import { usePhoneLookup } from "@/hooks/use-osint";
import { Badge } from "@/components/ui/badge";

const PHONE_TYPE_LABELS: Record<string, string> = {
  MOBILE: "Мобильный",
  FIXED_LINE: "Стационарный",
  FIXED_LINE_OR_MOBILE: "Стационарный/Мобильный",
  TOLL_FREE: "Бесплатный",
  PREMIUM_RATE: "Платный",
  SHARED_COST: "Совместная стоимость",
  VOIP: "VoIP",
  PAGER: "Пейджер",
  UAN: "UAN",
  VOICEMAIL: "Голосовая почта",
  UNKNOWN: "Неизвестно",
};

function PhoneResultCard({ data }: { data: Record<string, unknown> }) {
  if (!data || data.error) {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl border border-destructive/50 bg-destructive/10">
        <XCircle className="w-8 h-8 text-destructive shrink-0" />
        <div>
          <p className="font-semibold text-destructive">Некорректный номер</p>
          <p className="text-sm text-muted-foreground">{String(data?.error || "")}</p>
        </div>
      </div>
    );
  }

  const valid = data.valid as boolean;
  const international = data.international as string;
  const national = data.national as string | undefined;
  const country = data.country as string | undefined;
  const numberType = (data.number_type as string) || "UNKNOWN";

  return (
    <div className="rounded-xl border border-border bg-card/80 overflow-hidden">
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
              <Phone className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-mono font-bold">{international}</p>
              {national && <p className="text-sm text-muted-foreground">{national}</p>}
            </div>
          </div>
          <Badge variant={valid ? "default" : "destructive"} className="gap-1.5 shrink-0">
            {valid ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
            {valid ? "Валидный" : "Невалидный"}
          </Badge>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-border">
          {country && (
            <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
              <Globe className="w-4 h-4 text-primary shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Страна (код)</p>
                <p className="font-mono font-medium">{country} (+{(data.country_code as string) || "—"})</p>
              </div>
            </div>
          )}
          <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
            <Hash className="w-4 h-4 text-primary shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground">Тип номера</p>
              <p className="font-medium">{PHONE_TYPE_LABELS[numberType] || numberType}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PhoneTool() {
  const mutation = usePhoneLookup();

  return (
    <ToolView
      title="Phone Intelligence"
      description="Парсинг и валидация телефонных номеров. Международный формат (E.164): +79001234567."
      placeholder="+7 900 123-45-67 или +1234567890"
      icon={Phone}
      mutation={mutation}
      renderCustomVisual={(data) => data && <PhoneResultCard data={data as Record<string, unknown>} />}
    />
  );
}
