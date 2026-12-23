import { createContext, useContext } from "react";
import type { BlogPost, Note, Project, SiteContent, StreamEvent } from "../../types/siteContent";
import type { AdminSections } from "../services/adminApi";

export interface AdminContentContextType {
  content: SiteContent;
  isLoading: boolean;
  error: string | null;
  updateContent: (updates: Partial<SiteContent>) => void;
  refresh: () => Promise<void>;
  saveSection: (key: keyof AdminSections) => Promise<void>;
  createProject: (project: Project) => Promise<Project>;
  updateProject: (project: Project) => Promise<Project>;
  deleteProject: (projectId: string) => Promise<void>;
  createBlogPost: (post: BlogPost) => Promise<BlogPost>;
  updateBlogPost: (post: BlogPost) => Promise<BlogPost>;
  deleteBlogPost: (postId: string) => Promise<void>;
  createNote: (note: Note) => Promise<Note>;
  updateNote: (note: Note) => Promise<Note>;
  deleteNote: (noteId: string) => Promise<void>;
  createStream: (stream: StreamEvent) => Promise<StreamEvent>;
  updateStream: (stream: StreamEvent) => Promise<StreamEvent>;
  deleteStream: (streamId: string) => Promise<void>;
  fetchNewsletterSubscribers: (params?: { status?: string; q?: string; page?: number; limit?: number }) => Promise<void>;
  updateNewsletterStatus: (id: string, status: 'subscribed' | 'unsubscribed' | 'bounced') => Promise<void>;
  fetchContactSubmissions: (params?: { status?: string; q?: string; page?: number; limit?: number }) => Promise<void>;
  /** Real row counts from the API's pagination metadata. The lists are paged, so their length is not the total. */
  inboxTotals: { contact: number; newsletter: number };
  updateContactStatus: (id: string, status: 'new' | 'read' | 'replied' | 'archived') => Promise<void>;
}

export const AdminContentContext = createContext<AdminContentContextType | undefined>(undefined);

export function useAdminContent() {
  const context = useContext(AdminContentContext);
  if (!context) {
    throw new Error("useAdminContent must be used within AdminContentProvider");
  }
  return context;
}

export const useContent = useAdminContent;
