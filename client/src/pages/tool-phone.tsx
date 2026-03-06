import { Phone } from "lucide-react";
import { ToolView } from "@/components/ui/tool-view";
import { usePhoneLookup } from "@/hooks/use-osint";

export default function PhoneTool() {
  const mutation = usePhoneLookup();

  return (
    <ToolView
      title="Phone Intelligence"
      description="Extract carrier information, line type, geographic origin, and risk assessment for any international phone number."
      placeholder="Enter phone number (e.g. +1234567890)"
      icon={Phone}
      mutation={mutation}
    />
  );
}
