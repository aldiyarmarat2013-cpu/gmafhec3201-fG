import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

// Fetch History
export function useSearchHistory() {
  return useQuery({
    queryKey: [api.history.list.path],
    queryFn: async () => {
      const res = await fetch(api.history.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch history");
      return api.history.list.responses[200].parse(await res.json());
    },
  });
}

// Generic Mutation Factory for OSINT Lookups
function createLookupMutation<T extends keyof typeof api.lookup>(endpointKey: T) {
  return function useLookup() {
    const queryClient = useQueryClient();
    const { toast } = useToast();
    const endpoint = api.lookup[endpointKey];

    return useMutation({
      mutationFn: async (value: string) => {
        const payload = endpoint.input.parse({ value });
        const res = await fetch(endpoint.path, {
          method: endpoint.method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          credentials: "include",
        });

        if (!res.ok) {
          let message = "An error occurred during lookup";
          try {
            const json = await res.json();
            message = json.error || json.message || message;
          } catch {
            const text = await res.text();
            if (text) message = text;
          }
          throw new Error(message);
        }
        
        // Use z.any() parser or standard json parsing based on route def
        return await res.json();
      },
      onSuccess: () => {
        // Invalidate history to show the new search
        queryClient.invalidateQueries({ queryKey: [api.history.list.path] });
      },
      onError: (error) => {
        toast({
          title: "Lookup Failed",
          description: error.message,
          variant: "destructive",
        });
      }
    });
  };
}

export const usePhoneLookup = createLookupMutation("phone");
export const useIpLookup = createLookupMutation("ip");
export const useReverseIpLookup = createLookupMutation("reverseIp");
export const useNickLookup = createLookupMutation("nick");
export const useEmailLookup = createLookupMutation("email");
export const useProxyDetection = createLookupMutation("proxyDetection");
export const useUniversalLookup = createLookupMutation("universal");
export const useSherlockLookup = createLookupMutation("sherlock");
