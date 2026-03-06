import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout/app-layout";
import NotFound from "@/pages/not-found";

// Pages
import Dashboard from "@/pages/dashboard";
import PhoneTool from "@/pages/tool-phone";
import IpTool from "@/pages/tool-ip";
import ReverseIpTool from "@/pages/tool-revip";
import NickTool from "@/pages/tool-nick";
import EmailTool from "@/pages/tool-email";
import UsernameTool from "@/pages/tool-username";
import ProxyTool from "@/pages/tool-proxy";
import BreachTool from "@/pages/tool-breach";
import SettingsPage from "@/pages/settings";

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard}/>
        <Route path="/phone" component={PhoneTool}/>
        <Route path="/ip" component={IpTool}/>
        <Route path="/revip" component={ReverseIpTool}/>
        <Route path="/nick" component={NickTool}/>
        <Route path="/email" component={EmailTool}/>
        <Route path="/username-search" component={UsernameTool}/>
        <Route path="/proxy-detection" component={ProxyTool}/>
        <Route path="/breach-check" component={BreachTool}/>
        <Route path="/settings" component={SettingsPage}/>
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
