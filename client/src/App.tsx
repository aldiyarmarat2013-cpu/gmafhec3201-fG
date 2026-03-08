import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout/app-layout";
import NotFound from "@/pages/not-found";
import { LanguageProvider } from "@/hooks/use-language";
import { ThemeProvider } from "@/hooks/use-theme";

// Pages
import Dashboard from "@/pages/dashboard";
import PhoneTool from "@/pages/tool-phone";
import IpTool from "@/pages/tool-ip";
import ReverseIpTool from "@/pages/tool-revip";
import NickTool from "@/pages/tool-nick";
import EmailTool from "@/pages/tool-email";
import ProxyTool from "@/pages/tool-proxy";
import UniversalSearchTool from "@/pages/tool-universal";
import SettingsPage from "@/pages/settings";
import ManualsPage from "@/pages/manuals";
import ExposerAIPage from "@/pages/exposer-ai";

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard}/>
        <Route path="/manuals" component={ManualsPage}/>
        <Route path="/exposer-ai" component={ExposerAIPage}/>
        <Route path="/phone" component={PhoneTool}/>
        <Route path="/ip" component={IpTool}/>
        <Route path="/revip" component={ReverseIpTool}/>
        <Route path="/nick" component={NickTool}/>
        <Route path="/email" component={EmailTool}/>
        <Route path="/proxy-detection" component={ProxyTool}/>
        <Route path="/universal" component={UniversalSearchTool}/>
        <Route path="/settings" component={SettingsPage}/>
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <LanguageProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
