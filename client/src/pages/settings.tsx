import { Settings, Shield, HardDrive, Terminal } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export default function SettingsPage() {
  const { toast } = useToast();

  const handleClearCache = () => {
    toast({
      title: "Cache Purged",
      description: "Local temporary storage has been securely cleared.",
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="space-y-2">
        <div className="inline-flex items-center justify-center p-3 bg-secondary rounded-2xl border border-border mb-4">
          <Settings className="w-8 h-8 text-foreground" />
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">System Configuration</h1>
        <p className="text-muted-foreground text-lg">Manage workspace preferences, security protocols, and visual modes.</p>
      </div>

      <div className="grid gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Terminal className="w-5 h-5 text-primary" />
                Interface Settings
              </CardTitle>
              <CardDescription>Customize the tactical display.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Terminal Scanlines</Label>
                  <p className="text-sm text-muted-foreground">Toggle CRT monitor effect overlay.</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">High Contrast Data</Label>
                  <p className="text-sm text-muted-foreground">Force JSON outputs to maximum brightness.</p>
                </div>
                <Switch />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                Security & Privacy
              </CardTitle>
              <CardDescription>Manage how your session data is handled.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Strict Obfuscation</Label>
                  <p className="text-sm text-muted-foreground">Route all internal API requests through anonymizer.</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base text-destructive">Purge Local Cache</Label>
                  <p className="text-sm text-muted-foreground">Delete all temporary UI states and saved preferences.</p>
                </div>
                <Button variant="destructive" onClick={handleClearCache} className="gap-2">
                  <HardDrive className="w-4 h-4" /> Purge
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
