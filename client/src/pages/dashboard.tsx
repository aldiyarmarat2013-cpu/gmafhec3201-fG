import { Link } from "wouter";
import { motion } from "framer-motion";
import { 
  Phone, Globe, MapPin, User, Mail, UserSearch, 
  ShieldAlert, Fingerprint, Activity, ArrowRight
} from "lucide-react";
import { Card } from "@/components/ui/card";

const tools = [
  { id: "phone", title: "Phone Intel", desc: "Carrier, line type, and location data.", icon: Phone, color: "text-blue-500", url: "/phone" },
  { id: "ip", title: "IP Geolocation", desc: "Map physical location from IP address.", icon: MapPin, color: "text-emerald-500", url: "/ip" },
  { id: "revip", title: "Reverse IP", desc: "Discover domains on the same host.", icon: Globe, color: "text-indigo-500", url: "/revip" },
  { id: "email", title: "Email Analysis", desc: "Validate and check reputation.", icon: Mail, color: "text-amber-500", url: "/email" },
  { id: "nick", title: "Nickname Trace", desc: "Find profiles across platforms.", icon: User, color: "text-purple-500", url: "/nick" },
  { id: "user", title: "Username Search", desc: "Deep dive into username history.", icon: UserSearch, color: "text-pink-500", url: "/username-search" },
  { id: "proxy", title: "Proxy Detection", desc: "Identify VPNs, TOR, and proxies.", icon: Fingerprint, color: "text-cyan-500", url: "/proxy-detection" },
  { id: "breach", title: "Breach Check", desc: "Check exposure in data leaks.", icon: ShieldAlert, color: "text-red-500", url: "/breach-check" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export default function Dashboard() {
  return (
    <div className="space-y-10 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-border/50">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">System <span className="text-primary neon-text">Dashboard</span></h1>
          <p className="text-muted-foreground text-lg max-w-2xl">
            Select a module to initiate intelligence gathering protocols. All queries are logged securely.
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm font-mono bg-secondary/50 px-4 py-2 rounded-lg border border-border">
          <Activity className="w-4 h-4 text-primary animate-pulse" />
          <span>Status: <span className="text-primary font-bold">ONLINE</span></span>
        </div>
      </div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6"
      >
        {tools.map((tool) => (
          <motion.div key={tool.id} variants={itemVariants}>
            <Link href={tool.url}>
              <Card className="h-full bg-card/50 backdrop-blur-sm hover:bg-secondary/40 border-border/50 hover:border-primary/50 transition-all duration-300 group cursor-pointer overflow-hidden relative">
                {/* Hover gradient effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/0 via-transparent to-primary/0 group-hover:from-primary/10 group-hover:to-transparent transition-all duration-500"></div>
                
                <div className="p-6 flex flex-col h-full relative z-10">
                  <div className={`p-3 rounded-xl bg-background/50 border border-border/50 w-fit mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg ${tool.color}`}>
                    <tool.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">{tool.title}</h3>
                  <p className="text-muted-foreground text-sm flex-1">{tool.desc}</p>
                  
                  <div className="mt-6 flex items-center text-xs font-mono font-bold text-muted-foreground group-hover:text-primary transition-colors">
                    <span>INITIATE</span>
                    <ArrowRight className="w-4 h-4 ml-2 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                  </div>
                </div>
              </Card>
            </Link>
          </motion.div>
        ))}
      </motion.div>

      {/* Decorative Bottom Section */}
      <div className="mt-20 pt-10 border-t border-border/30 flex justify-center opacity-30">
         <pre className="text-[10px] font-mono text-center text-primary leading-tight">
{`    ____  _____ _____ _   _  _____ 
   / __ \\/ ____|_   _| \\ | | |_   _|
  | |  | \\___ \\  | | |  \\| |   | |  
  | |  | |___) | | | | . \` |   | |  
  | |__| |____/ _| |_| |\\  |  _| |_ 
   \\____/|_____|_____|_| \\_| |_____|
                                    
  >> SECURE CONNECTION ESTABLISHED
  >> AWAITING OPERATOR INPUT`}
         </pre>
      </div>
    </div>
  );
}
