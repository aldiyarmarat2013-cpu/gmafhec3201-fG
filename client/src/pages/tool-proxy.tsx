import { Fingerprint } from "lucide-react";
import { ToolView } from "@/components/ui/tool-view";
import { useProxyDetection } from "@/hooks/use-osint";

export default function ProxyTool() {
  const mutation = useProxyDetection();

  // Attempt to extract a risk score from common API responses
  const extractScore = (data: any) => {
    if (!data) return null;
    
    // Logic to guess risk score based on generic keys
    let score = 0;
    
    if (data.riskScore !== undefined) {
      score = typeof data.riskScore === 'number' ? data.riskScore : parseInt(data.riskScore);
    } else if (data.fraud_score !== undefined) {
      score = typeof data.fraud_score === 'number' ? data.fraud_score : parseInt(data.fraud_score);
    } else if (data.isProxy || data.vpn || data.tor) {
      score = 95; // High risk if explicitly flagged
    } else {
      score = 5; // Low risk default
    }

    return {
      score,
      label: "Anonymization Risk",
      invert: true // High score = bad/red (proxy detected)
    };
  };

  return (
    <ToolView
      title="Proxy & VPN Detection"
      description="Deanonymize traffic by detecting VPNs, TOR exit nodes, residential proxies, and datacenter IP ranges."
      placeholder="Enter IP address to test"
      icon={Fingerprint}
      mutation={mutation}
      extractScore={extractScore}
    />
  );
}
