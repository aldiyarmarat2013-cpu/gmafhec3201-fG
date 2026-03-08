import { Settings, Shield, HardDrive, Globe, Sun } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { useLanguage, useT } from "@/hooks/use-language";
import { useTheme } from "@/hooks/use-theme";
import { useQueryClient } from "@tanstack/react-query";

export default function SettingsPage() {
  const { toast } = useToast();
  const { language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();
  const t = useT();
  const queryClient = useQueryClient();

  const handleClearCache = () => {
    try {
      queryClient.clear();
    } catch {
      // ignore
    }

    try {
      if (typeof window !== "undefined") {
        window.localStorage.clear();
        window.sessionStorage.clear();
      }
    } catch {
      // ignore
    }

    toast({
      title: t("settings.cache.clearedTitle", "Кэш очищен"),
      description: t(
        "settings.cache.clearedDesc",
        "Локальные данные и история на этом устройстве очищены.",
      ),
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="space-y-2">
        <div className="inline-flex items-center justify-center p-3 bg-secondary rounded-2xl border border-border mb-4">
          <Settings className="w-8 h-8 text-foreground" />
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
          {t("settings.title", "Настройки системы")}
        </h1>
        <p className="text-muted-foreground text-lg">
          {t(
            "settings.subtitle",
            "Управление параметрами рабочего места и приватностью.",
          )}
        </p>
      </div>

      <div className="grid gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sun className="w-5 h-5 text-primary" />
                {t("settings.theme.sectionTitle", "Тема оформления")}
              </CardTitle>
              <CardDescription>
                {t("settings.theme.sectionDesc", "Светлая или тёмная тема интерфейса.")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Select value={theme} onValueChange={(v) => setTheme(v as "light" | "dark")}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">{t("settings.theme.light", "Светлая")}</SelectItem>
                  <SelectItem value="dark">{t("settings.theme.dark", "Тёмная")}</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-primary" />
                {t(
                  "settings.language.sectionTitle",
                  "Язык интерфейса",
                )}
              </CardTitle>
              <CardDescription>
                {t(
                  "settings.language.sectionDesc",
                  "Выберите язык интерфейса приложения.",
                )}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Select value={language} onValueChange={(v) => setLanguage(v as "ru" | "en")}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ru">{t("settings.language.russian", "Русский")}</SelectItem>
                  <SelectItem value="en">{t("settings.language.english", "English")}</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                {t(
                  "settings.cache.sectionTitle",
                  "Кэш и локальные данные",
                )}
              </CardTitle>
              <CardDescription>
                {t(
                  "settings.cache.sectionDesc",
                  "Очистить историю, кеш ответов и локальные настройки.",
                )}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between gap-4 flex-wrap">
              <Button
                variant="destructive"
                onClick={handleClearCache}
                className="gap-2"
              >
                <HardDrive className="w-4 h-4" />{" "}
                {t("settings.cache.button", "Очистить кэш")}
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
