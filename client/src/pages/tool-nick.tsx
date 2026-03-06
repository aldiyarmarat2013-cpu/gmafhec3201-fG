import { User } from "lucide-react";
import { ToolView } from "@/components/ui/tool-view";
import { useNickLookup } from "@/hooks/use-osint";

export default function NickTool() {
  const mutation = useNickLookup();

  return (
    <ToolView
      title="Nickname Trace"
      description="Scan hundreds of platforms, forums, and social networks to find where a specific alias or nickname has been registered."
      placeholder="Enter nickname/alias"
      icon={User}
      mutation={mutation}
    />
  );
}
