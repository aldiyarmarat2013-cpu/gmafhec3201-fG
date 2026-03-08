import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./app-sidebar";
import { Shield, Settings } from "lucide-react";
import { Button } from "../ui/button";
import { Link } from "wouter";

export function AppLayout({ children }: { children: React.ReactNode }) {
  // Use a fixed darker layout theme for the whole app
  const style = {
    "--sidebar-width": "18rem",
  } as React.CSSProperties;

  return (
    <SidebarProvider style={style}>
      <div className="flex min-h-screen w-full bg-background text-foreground selection:bg-primary/30 selection:text-primary">
        <AppSidebar />
        
        <div className="flex flex-col flex-1 min-w-0 h-screen overflow-hidden">
          {/* Top Header */}
          <header className="h-14 flex items-center justify-between px-4 border-b border-border bg-background/95 backdrop-blur-sm z-10 shrink-0">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="text-muted-foreground hover:text-primary transition-colors" />
              <div className="hidden md:flex items-center gap-2 text-xs font-mono text-muted-foreground border border-border px-3 py-1 rounded-full bg-secondary/30">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                SYSTEM SECURE
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" asChild className="text-muted-foreground hover:text-primary rounded-full">
                <Link href="/settings">
                  <Settings className="w-5 h-5" />
                </Link>
              </Button>
              <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30 text-primary">
                <Shield className="w-4 h-4" />
              </div>
            </div>
          </header>

          {/* Main Content Area */}
          <main className="flex-1 overflow-y-auto custom-scrollbar relative">
            {/* Background decorative elements */}
            <div className="fixed top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[120px] pointer-events-none -z-10"></div>
            <div className="fixed bottom-0 right-1/4 w-[30rem] h-[30rem] bg-blue-500/5 rounded-full blur-[150px] pointer-events-none -z-10"></div>
            
            <div className="container p-6 md:p-8 lg:p-12 mx-auto pb-24">
              {children}
            </div>

            {/* Watermark */}
            <div className="fixed bottom-2 right-4 text-[10px] font-mono text-muted-foreground/40 tracking-widest select-none pointer-events-none z-0">
              by Kairo
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
