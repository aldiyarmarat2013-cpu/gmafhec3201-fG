import { Link, useLocation } from "wouter";
import { 
  Phone, Globe, MapPin, User, Mail, UserSearch, 
  ShieldAlert, Fingerprint, Settings, History,
  Terminal, Home
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { useSearchHistory } from "@/hooks/use-osint";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format } from "date-fns";

const navGroups = [
  {
    label: "Main",
    items: [
      { title: "Dashboard", url: "/", icon: Home },
    ]
  },
  {
    label: "Core Tools",
    items: [
      { title: "Phone Lookup", url: "/phone", icon: Phone },
      { title: "IP Geolocation", url: "/ip", icon: MapPin },
      { title: "Reverse IP", url: "/revip", icon: Globe },
      { title: "Email Intel", url: "/email", icon: Mail },
      { title: "Nickname Trace", url: "/nick", icon: User },
    ]
  },
  {
    label: "OSINT Intelligence",
    items: [
      { title: "Username Search", url: "/username-search", icon: UserSearch },
      { title: "Breach Check", url: "/breach-check", icon: ShieldAlert },
    ]
  },
  {
    label: "Deanonymization",
    items: [
      { title: "Proxy Detection", url: "/proxy-detection", icon: Fingerprint },
    ]
  },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { data: history } = useSearchHistory();

  return (
    <Sidebar className="border-r border-border bg-sidebar">
      <SidebarHeader className="p-4 pt-6">
        <div className="flex items-center gap-3 px-2">
          <div className="bg-primary/20 p-2 rounded-lg border border-primary/30">
            <Terminal className="w-6 h-6 text-primary neon-text" />
          </div>
          <div>
            <h2 className="font-bold text-lg tracking-tight leading-none">OSINT<span className="text-primary">_CORE</span></h2>
            <p className="text-[10px] text-muted-foreground font-mono tracking-widest">WORKSPACE v2.0</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {navGroups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="text-xs uppercase tracking-wider text-muted-foreground/70 font-bold mb-1">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const isActive = location === item.url;
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton 
                        asChild 
                        isActive={isActive}
                        className={isActive ? "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary transition-colors border-l-2 border-primary" : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors border-l-2 border-transparent"}
                      >
                        <Link href={item.url} className="flex items-center gap-3">
                          <item.icon className="w-4 h-4" />
                          <span className="font-medium">{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}

        <SidebarSeparator className="my-2" />

        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground/70 font-bold mb-2">
            <History className="w-3 h-3" /> Recent Queries
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <ScrollArea className="h-[200px] w-full px-2">
              <div className="space-y-1">
                {(!history || history.length === 0) ? (
                  <p className="text-xs text-muted-foreground italic px-2 py-4 text-center">No recent activity</p>
                ) : (
                  history.slice(0, 10).map((log) => (
                    <div key={log.id} className="text-xs py-2 px-3 rounded-md hover:bg-secondary/50 cursor-default transition-colors group">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-primary capitalize">{log.tool}</span>
                        <span className="text-[10px] text-muted-foreground">
                          {format(new Date(log.createdAt), 'HH:mm')}
                        </span>
                      </div>
                      <p className="font-mono text-muted-foreground truncate group-hover:text-foreground transition-colors">
                        {log.query}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-auto">
           <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground">
                <Link href="/settings" className="flex items-center gap-3">
                  <Settings className="w-4 h-4" />
                  <span>Settings</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>

      </SidebarContent>
    </Sidebar>
  );
}
