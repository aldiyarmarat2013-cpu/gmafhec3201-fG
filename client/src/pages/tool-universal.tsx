import {
  Search,
  Phone,
  Mail,
  User,
  Globe,
  MapPin,
  ExternalLink,
  FileText,
  Database,
  Shield,
  AlertTriangle,
} from "lucide-react";
import { ToolView } from "@/components/ui/tool-view";
import { useUniversalLookup } from "@/hooks/use-osint";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const PHONE_TYPE: Record<string, string> = {
  MOBILE: "Мобильный",
  FIXED_LINE: "Стационарный",
  VOIP: "VoIP",
  UNKNOWN: "—",
};

function SherlockResultCard({ data }: { data: Record<string, unknown> }) {
  if (!data || (data as any).error) {
    return (
      <Card className="p-5 border-border/60 border-blue-600/20 bg-blue-50/5">
        <h4 className="flex items-center gap-2 font-semibold mb-3">
          <Database className="w-5 h-5 text-blue-600" />
          Поиск в базе Sherlock
        </h4>
        <p className="text-sm text-muted-foreground">
          {(data as any).error ? `Ошибка: ${(data as any).error}` : "Активирован поиск в базе данных..."}
        </p>
      </Card>
    );
  }

  const botUrl = (data as any).bot_url as string | undefined;

  return (
    <Card className="p-5 border-border/60 border-blue-600/20 bg-blue-50/5">
      <h4 className="flex items-center gap-2 font-semibold mb-3">
        <Database className="w-5 h-5 text-blue-600" />
        Поиск в базе данных Sherlock
      </h4>
      <div className="space-y-3 text-sm">
        <Badge variant="outline" className="bg-blue-50">
          Telegram бот
        </Badge>
        <p className="text-muted-foreground">
          {(data as any).hint}
        </p>
        {botUrl && (
          <Button variant="default" size="sm" asChild>
            <a href={botUrl} target="_blank" rel="noopener noreferrer" className="gap-2">
              <ExternalLink className="w-4 h-4" />
              Открыть поиск в Sherlock
            </a>
          </Button>
        )}
        {(data as any).instructions && (
          <p className="text-xs text-muted-foreground italic">
            {(data as any).instructions}
          </p>
        )}
      </div>
    </Card>
  );
}

function UniversalResultCard({ data }: { data: Record<string, unknown> }) {
  const query = (data?.query as string) || "";
  const detected = (data?.detected_types as string[]) || [];
  const phone = data?.phone as Record<string, unknown> | null;
  const email = data?.email as Record<string, unknown> | null;
  const social = data?.social as Record<string, unknown> | null;
  const ip = data?.ip as Record<string, unknown> | null;
  const dadata = data?.dadata as Record<string, unknown> | null;
  const sherlockData = data?.sherlock_data as Record<string, unknown> | null;

  const hasPhone = phone && !(phone as any).error;
  const hasEmail = email && !(email as any).error;
  const hasSocial = social && (social as any).profiles;
  const hasIp = ip && !(ip as any).error;
  const hasDadata = dadata && Object.keys(dadata).length > 0;
  const hasSherlock = sherlockData && !(sherlockData as any).error;

  const hasAny = hasPhone || hasEmail || hasSocial || hasIp || hasDadata || hasSherlock;

  if (!hasAny && !social?.hint) {
    return (
      <Card className="p-8 text-center border-border/60">
        <Search className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
        <p className="font-medium">По запросу «{query}» данных не найдено</p>
        <p className="text-sm text-muted-foreground mt-1">
          Введите: телефон, email, никнейм, ФИО или IP
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {detected.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {detected.map((t) => (
            <Badge key={t} variant="secondary">{t}</Badge>
          ))}
        </div>
      )}

      {hasSherlock && <SherlockResultCard data={sherlockData as Record<string, unknown>} />}

      {hasPhone && (
        <Card className="p-5 border-border/60">
          <h4 className="flex items-center gap-2 font-semibold mb-3">
            <Phone className="w-5 h-5 text-primary" />
            Телефон
          </h4>
          <div className="grid gap-2 text-sm">
            <p className="font-mono text-lg">{(phone as any).international}</p>
            {(phone as any).country && (
              <p className="text-muted-foreground">
                Страна: {(phone as any).country} (+{(phone as any).country_code})
              </p>
            )}
            {(phone as any).number_type && (
              <p className="text-muted-foreground">
                Тип: {PHONE_TYPE[(phone as any).number_type] || (phone as any).number_type}
              </p>
            )}
            {(phone as any).valid === false && (
              <p className="text-amber-600">{(phone as any).error}</p>
            )}
          </div>
        </Card>
      )}

      {hasEmail && (
        <Card className="p-5 border-border/60">
          <h4 className="flex items-center gap-2 font-semibold mb-3">
            <Mail className="w-5 h-5 text-primary" />
            Email / Домен
          </h4>
          <div className="space-y-2 text-sm">
            {(email as any).email && (
              <p className="font-mono">{(email as any).email}</p>
            )}
            {(email as any).domain && (
              <p className="font-mono">{(email as any).domain}</p>
            )}
            {(email as any).possible_profiles && (
              <div className="flex flex-wrap gap-2 mt-3">
                {Object.entries((email as any).possible_profiles).map(([k, v]) => (
                  <Button key={k} variant="outline" size="sm" asChild>
                    <a href={v as string} target="_blank" rel="noopener noreferrer" className="gap-1.5">
                      <ExternalLink className="w-3.5 h-3.5" />
                      {k}
                    </a>
                  </Button>
                ))}
              </div>
            )}
          </div>
        </Card>
      )}

      {hasSocial && (
        <Card className="p-5 border-border/60">
          <h4 className="flex items-center gap-2 font-semibold mb-3">
            <User className="w-5 h-5 text-primary" />
            Профили в соцсетях (СНГ + мир)
          </h4>
          <div className="flex flex-wrap gap-2">
            {Object.entries((social as any).profiles || {}).map(([k, v]) => (
              <Button key={k} variant="outline" size="sm" asChild>
                <a href={v as string} target="_blank" rel="noopener noreferrer" className="gap-1.5">
                  <ExternalLink className="w-3.5 h-3.5" />
                  {k}
                </a>
              </Button>
            ))}
          </div>
          {(social as any).hint && (
            <p className="text-xs text-muted-foreground mt-2">{(social as any).hint}</p>
          )}
        </Card>
      )}

      {hasIp && (
        <Card className="p-5 border-border/60">
          <h4 className="flex items-center gap-2 font-semibold mb-3">
            <Globe className="w-5 h-5 text-primary" />
            IP-адрес
          </h4>
          <div className="grid gap-1.5 text-sm">
            <p className="font-mono">{(ip as any).ip}</p>
            {(ip as any).hostname && (ip as any).hostname !== "—" && (
              <p className="text-muted-foreground">Hostname: {(ip as any).hostname}</p>
            )}
            <p className="text-muted-foreground">
              <MapPin className="w-4 h-4 inline mr-1" />
              {(ip as any).city}, {(ip as any).country}
            </p>
            <p className="text-muted-foreground">ISP: {(ip as any).isp}</p>
            {((ip as any).is_proxy || (ip as any).is_datacenter) && (
              <Badge variant="destructive" className="w-fit">
                {(ip as any).is_proxy && "Proxy/VPN "}
                {(ip as any).is_datacenter && "Датацентр"}
              </Badge>
            )}
          </div>
        </Card>
      )}

      {hasDadata && (
        <Card className="p-5 border-border/60">
          <h4 className="flex items-center gap-2 font-semibold mb-3">
            <FileText className="w-5 h-5 text-primary" />
            DaData: ФИО
          </h4>
          <div className="text-sm space-y-1">
            {(dadata as any).surname && <p>Фамилия: {(dadata as any).surname}</p>}
            {(dadata as any).name && <p>Имя: {(dadata as any).name}</p>}
            {(dadata as any).patronymic && <p>Отчество: {(dadata as any).patronymic}</p>}
            {(dadata as any).gender && <p>Пол: {(dadata as any).gender}</p>}
          </div>
        </Card>
      )}

      {(social as any)?.hint && !hasSocial && (
        <p className="text-sm text-muted-foreground">{(social as any).hint}</p>
      )}
    </div>
  );
}

export default function UniversalSearchTool() {
  const mutation = useUniversalLookup();

  return (
    <ToolView
      title="Поиск с базы данных"
      description="Поиск по большой базе Sherlock (Telegram бот). Введите ФИО, номер телефона, email, никнейм или IP. Результаты из множества источников включая СНГ (VK, ОК, Telegram и др.)"
      placeholder="ФИО, +79001234567, email@mail.ru, никнейм, 8.8.8.8"
      icon={Search}
      mutation={mutation}
      renderCustomVisual={(data) => data && <UniversalResultCard data={data as Record<string, unknown>} />}
    />
  );
}
