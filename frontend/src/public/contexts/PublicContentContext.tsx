import { createContext, useContext } from "react";
import type { SiteContent } from "../../types/siteContent";

export interface PublicContentContextType {
  content: SiteContent;
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export const PublicContentContext = createContext<PublicContentContextType | undefined>(undefined);

export function usePublicContent() {
  const context = useContext(PublicContentContext);
  if (!context) {
    throw new Error("usePublicContent must be used within PublicContentProvider");
  }
  return context;
}

export const useContent = usePublicContent;
