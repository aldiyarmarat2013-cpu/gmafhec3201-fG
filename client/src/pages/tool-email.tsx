import { Mail } from "lucide-react";
import { ToolView } from "@/components/ui/tool-view";
import { useEmailLookup } from "@/hooks/use-osint";

export default function EmailTool() {
  const mutation = useEmailLookup();

  return (
    <ToolView
      title="Email Analysis"
      description="Verify email existence, check domain MX records, detect disposable providers, and gather reputation metrics."
      placeholder="Enter email address (e.g. target@example.com)"
      icon={Mail}
      mutation={mutation}
    />
  );
}
