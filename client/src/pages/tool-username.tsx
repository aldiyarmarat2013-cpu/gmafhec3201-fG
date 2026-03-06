import { UserSearch } from "lucide-react";
import { ToolView } from "@/components/ui/tool-view";
import { useUsernameSearch } from "@/hooks/use-osint";

export default function UsernameTool() {
  const mutation = useUsernameSearch();

  return (
    <ToolView
      title="Username Deep Search"
      description="Advanced correlation engine to find relationships, archived data, and associated accounts for a target username."
      placeholder="Enter exact username"
      icon={UserSearch}
      mutation={mutation}
    />
  );
}
