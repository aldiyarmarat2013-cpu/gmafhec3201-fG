import { Globe } from "lucide-react";
import { ToolView } from "@/components/ui/tool-view";
import { useReverseIpLookup } from "@/hooks/use-osint";

export default function ReverseIpTool() {
  const mutation = useReverseIpLookup();

  return (
    <ToolView
      title="Reverse IP Lookup"
      description="Discover other domains hosted on the same server. Useful for finding interconnected infrastructure and hidden sites."
      placeholder="Enter IP or Domain (e.g. example.com)"
      icon={Globe}
      mutation={mutation}
    />
  );
}
