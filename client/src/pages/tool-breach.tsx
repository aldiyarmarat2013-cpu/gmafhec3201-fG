import { ShieldAlert } from "lucide-react";
import { ToolView } from "@/components/ui/tool-view";
import { useBreachCheck } from "@/hooks/use-osint";

export default function BreachTool() {
  const mutation = useBreachCheck();

  const extractScore = (data: any) => {
    if (!data) return null;
    
    let score = 100; // Assume safe until proven otherwise
    let breaches = 0;

    // Guess based on common breach API structures
    if (Array.isArray(data)) {
      breaches = data.length;
    } else if (data.breaches && Array.isArray(data.breaches)) {
      breaches = data.breaches.length;
    } else if (data.found !== undefined) {
      breaches = data.found ? 1 : 0;
    }

    if (breaches > 0) {
      score = Math.max(0, 100 - (breaches * 20)); // Reduce safety score per breach
    }

    return {
      score,
      label: "Data Safety Score",
      invert: false // Low score = bad/red (breaches found), High score = good/green
    };
  };

  return (
    <ToolView
      title="Data Breach Check"
      description="Query known data dumps and compromised databases to see if credentials or personal information have been exposed."
      placeholder="Enter email or username to check"
      icon={ShieldAlert}
      mutation={mutation}
      extractScore={extractScore}
    />
  );
}
