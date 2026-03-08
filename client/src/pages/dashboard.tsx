import { Link } from "wouter";
import { motion } from "framer-motion";
import { 
  Phone, Globe, MapPin, User, Mail, 
  Fingerprint, ArrowRight, BookOpen, Shield, Bot, Database
} from "lucide-react";
import { Card } from "@/components/ui/card";

const mainTools = [
  { id: "exposer", title: "ExposerAI", desc: "ИИ чат для OSINT разведки. Получайте ответы на вопросы.", icon: Bot, color: "text-cyan-500", url: "/exposer-ai", featured: true },
];

const coreTools = [
  { id: "phone", title: "Phone Intel", desc: "Валидация номера, страна, тип.", icon: Phone, color: "text-blue-500", url: "/phone" },
  { id: "ip", title: "IP Geolocation", desc: "Геолокация, ISP, провайдер.", icon: MapPin, color: "text-emerald-500", url: "/ip" },
  { id: "revip", title: "Reverse IP", desc: "Домены на хосте, rDNS записи.", icon: Globe, color: "text-indigo-500", url: "/revip" },
  { id: "email", title: "Email / Domain", desc: "Валидация, проверка MX записей.", icon: Mail, color: "text-amber-500", url: "/email" },
  { id: "nick", title: "Nickname Trace", desc: "Поиск по никнейму в соцсетях.", icon: User, color: "text-purple-500", url: "/nick" },
  { id: "proxy", title: "Proxy Detection", desc: "Определение VPN, прокси, датацентр.", icon: Fingerprint, color: "text-red-500", url: "/proxy-detection" },
];

const specialTools = [
  { id: "universal", title: "Database Search", desc: "Поиск по базе Sherlock. Телефон, email, IP, ФИО.", icon: Database, color: "text-rose-500", url: "/universal" },
];

const resourceTools = [
  { id: "manuals", title: "Documentation", desc: "Локальные мануалы и гайды.", icon: BookOpen, color: "text-orange-500", url: "/manuals" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

function ToolCard({ tool, featured = false }: { tool: any; featured?: boolean }) {
  return (
    <Link href={tool.url}>
      <Card className={`h-full backdrop-blur-sm hover:border-primary/40 transition-all duration-300 group cursor-pointer overflow-hidden ${
        featured 
          ? "bg-gradient-to-br from-primary/10 to-primary/5 border-primary/30 shadow-lg" 
          : "bg-card/80 border-border hover:bg-card"
      }`}>
        <div className="p-6 flex flex-col h-full">
          <div className={`p-3 rounded-xl bg-secondary/60 border border-border w-fit mb-4 group-hover:bg-primary/10 group-hover:border-primary/30 transition-colors ${tool.color}`}>
            <tool.icon className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold mb-2 group-hover:text-primary transition-colors">{tool.title}</h3>
          <p className="text-muted-foreground text-sm flex-1 leading-relaxed">{tool.desc}</p>
          <div className="mt-5 flex items-center text-xs font-mono font-semibold text-muted-foreground group-hover:text-primary transition-colors">
            <span>Открыть</span>
            <ArrowRight className="w-4 h-4 ml-2 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
          </div>
        </div>
      </Card>
    </Link>
  );
}

export default function Dashboard() {
  return (
    <div className="space-y-12 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-border/50">
        <div className="space-y-3">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            OSINT <span className="text-primary">Workspace</span>
          </h1>
          <p className="text-muted-foreground text-base max-w-2xl">
            Полный набор инструментов разведки открытых источников. Все операции логируются.
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm font-mono bg-primary/5 border border-primary/20 px-4 py-3 rounded-lg whitespace-nowrap">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-muted-foreground">Статус:</span>
          <span className="text-primary font-semibold">Онлайн</span>
        </div>
      </div>

      {/* Featured - ExposerAI */}
      <div className="space-y-3">
        <h2 className="text-sm px-1 uppercase tracking-widest font-bold text-muted-foreground/70">Рекомендуемое</h2>
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 gap-6"
        >
          {mainTools.map((tool) => (
            <motion.div key={tool.id} variants={itemVariants}>
              <ToolCard tool={tool} featured={true} />
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Core Tools */}
      <div className="space-y-4">
        <h2 className="text-sm px-1 uppercase tracking-widest font-bold text-muted-foreground/70">Основные инструменты</h2>
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {coreTools.map((tool) => (
            <motion.div key={tool.id} variants={itemVariants}>
              <ToolCard tool={tool} />
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Special Tools */}
      <div className="space-y-4">
        <h2 className="text-sm px-1 uppercase tracking-widest font-bold text-muted-foreground/70">Специальные инструменты</h2>
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          {specialTools.map((tool) => (
            <motion.div key={tool.id} variants={itemVariants}>
              <ToolCard tool={tool} />
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Resources */}
      <div className="space-y-4">
        <h2 className="text-sm px-1 uppercase tracking-widest font-bold text-muted-foreground/70">Ресурсы</h2>
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 gap-6"
        >
          {resourceTools.map((tool) => (
            <motion.div key={tool.id} variants={itemVariants}>
              <ToolCard tool={tool} />
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-4 pt-8 border-t border-border/30">
        <div className="text-center space-y-1">
          <p className="text-2xl font-bold text-primary">9</p>
          <p className="text-xs text-muted-foreground">Инструментов</p>
        </div>
        <div className="text-center space-y-1">
          <p className="text-2xl font-bold text-primary">∞</p>
          <p className="text-xs text-muted-foreground">Запросов</p>
        </div>
        <div className="text-center space-y-1">
          <p className="text-2xl font-bold text-primary">0ms</p>
          <p className="text-xs text-muted-foreground">Задержка</p>
        </div>
      </div>
    </div>
  );
}
