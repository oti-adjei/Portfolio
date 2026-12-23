import type { BlogPost, ContactSubmission, GalleryImage, NewsletterSubscriber, Note, Project, ProjectStatus, StreamEvent } from "../../types/siteContent";

export type ProjectDto = {
  id: string;
  title: string;
  category: string;
  year?: string;
  thumbnail: { url: string; alt: string };
  tags: string[];
  links?: Array<{ label: string; url: string }>;
  overview: {
    description: string;
    client?: string;
    duration?: string;
    role?: string;
  };
  details: {
    challenge: string;
    solution: string;
    results: string[];
  };
  gallery: { images: Array<{ url: string; alt?: string; caption?: string; type?: string }> };
  featured?: boolean;
  status?: string;
  icon_url?: string;
  accent_color?: string;
  sort_order?: number;
  published?: boolean;
};

const STATUSES: readonly ProjectStatus[] = ["building", "shipped", "experiment"];
const IMAGE_TYPES: readonly NonNullable<GalleryImage["type"]>[] = ["web", "mobile", "product"];

function toImageType(value: unknown): GalleryImage["type"] {
  return IMAGE_TYPES.includes(value as NonNullable<GalleryImage["type"]>)
    ? (value as GalleryImage["type"])
    : undefined;
}

export type BlogPostDto = {
  id: string;
  title: string;
  slug: string;
  date: string;
  excerpt?: string;
  content?: string;
  external_url?: string;
  tags: string[];
  published: boolean;
};

export type NoteDto = {
  id: string;
  title: string;
  slug: string;
  date: string;
  content?: string;
  category?: string;
  published: boolean;
};

export type StreamEventDto = {
  id: string;
  title: string;
  date?: string;
  time?: string;
  platform: "twitch" | "tiktok" | "youtube";
  stream_url?: string;
  description?: string;
  is_recurring?: boolean;
  recurring_day?: string;
};

export function toProject(dto: ProjectDto): Project {
  return {
    id: dto.id,
    title: dto.title,
    category: dto.category,
    year: dto.year ?? "",
    thumbnail: dto.thumbnail,
    tags: Array.isArray(dto.tags) ? dto.tags : [],
    links: (Array.isArray(dto.links) ? dto.links : []).map((link) => ({
      label: link.label,
      url: link.url,
    })),
    overview: {
      description: dto.overview?.description ?? "",
      client: dto.overview?.client ?? "",
      duration: dto.overview?.duration ?? "",
      role: dto.overview?.role ?? "",
    },
    details: {
      challenge: dto.details?.challenge ?? "",
      solution: dto.details?.solution ?? "",
      results: Array.isArray(dto.details?.results) ? dto.details.results : [],
    },
    gallery: {
      // Guard the shape rather than trusting it. gallery_images is stored as JSON and a row
      // written with the wrong shape used to throw here on `.map` — which rejected the
      // whole refresh() and silently left the admin rendering bundled mock data instead of
      // the database. One malformed row must not be able to blank every list.
      // `type` used to be dropped here, so a save from the admin silently erased it.
      images: (Array.isArray(dto.gallery?.images) ? dto.gallery.images : []).map((image) => ({
        url: image.url,
        caption: image.caption ?? "",
        type: toImageType(image.type),
      })),
    },
    featured: dto.featured === true,
    status: STATUSES.includes(dto.status as ProjectStatus) ? (dto.status as ProjectStatus) : "shipped",
    iconUrl: dto.icon_url ?? "",
    accentColor: dto.accent_color ?? "",
    // Default true: the public API only ever returns published rows, and treating a
    // missing flag as draft would make every project disappear from the public site.
    published: dto.published ?? true,
  };
}

export function fromProject(project: Project): ProjectDto {
  return {
    id: String(project.id),
    title: project.title,
    category: project.category,
    year: project.year,
    thumbnail: project.thumbnail,
    tags: project.tags,
    links: project.links,
    overview: {
      description: project.overview.description,
      client: project.overview.client || undefined,
      duration: project.overview.duration || undefined,
      role: project.overview.role || undefined,
    },
    details: {
      challenge: project.details.challenge,
      solution: project.details.solution,
      results: project.details.results,
    },
    gallery: {
      images: project.gallery.images.map((image) => ({
        url: image.url,
        caption: image.caption,
        ...(image.type ? { type: image.type } : {}),
      })),
    },
    published: project.published,
    featured: project.featured ?? false,
    status: project.status ?? "shipped",
    icon_url: project.iconUrl ?? "",
    accent_color: project.accentColor ?? "",
  };
}

export function toBlogPost(dto: BlogPostDto): BlogPost {
  return {
    id: dto.id,
    title: dto.title,
    slug: dto.slug,
    date: dto.date,
    excerpt: dto.excerpt ?? "",
    content: dto.content,
    externalUrl: dto.external_url,
    tags: dto.tags ?? [],
    published: !!dto.published,
  };
}

export function fromBlogPost(post: BlogPost): BlogPostDto {
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    date: post.date,
    excerpt: post.excerpt,
    content: post.content,
    external_url: post.externalUrl,
    tags: post.tags,
    published: post.published,
  };
}

export function toNote(dto: NoteDto): Note {
  return {
    id: dto.id,
    title: dto.title,
    slug: dto.slug,
    date: dto.date,
    content: dto.content ?? "",
    category: dto.category,
    published: !!dto.published,
  };
}

export function fromNote(note: Note): NoteDto {
  return {
    id: note.id,
    title: note.title,
    slug: note.slug,
    date: note.date,
    content: note.content,
    category: note.category,
    published: note.published,
  };
}

function dayToNumber(day?: string): number | undefined {
  if (!day) return undefined;
  const map: Record<string, number> = {
    sunday: 0,
    monday: 1,
    tuesday: 2,
    wednesday: 3,
    thursday: 4,
    friday: 5,
    saturday: 6,
  };
  const normalized = day.toLowerCase();
  return map[normalized];
}

function numberToDay(day?: number): string | undefined {
  if (day === undefined || day === null) return undefined;
  const map = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  return map[day] ?? undefined;
}

export function toStreamEvent(dto: StreamEventDto): StreamEvent {
  return {
    id: dto.id,
    title: dto.title,
    date: dto.date ?? "",
    time: dto.time ?? "",
    platform: dto.platform,
    streamUrl: dto.stream_url,
    description: dto.description,
    isRecurring: !!dto.is_recurring,
    recurringDay: dayToNumber(dto.recurring_day),
  };
}

export function fromStreamEvent(event: StreamEvent): StreamEventDto {
  return {
    id: event.id,
    title: event.title,
    date: event.date || undefined,
    time: event.time || undefined,
    platform: event.platform,
    stream_url: event.streamUrl,
    description: event.description,
    is_recurring: event.isRecurring,
    recurring_day: numberToDay(event.recurringDay),
  };
}

export type NewsletterSubscriberDto = {
  id: string;
  email: string;
  name: string | null;
  source: string;
  status: "subscribed" | "unsubscribed" | "bounced";
  created_at: string;
  updated_at: string;
};

export type ContactSubmissionDto = {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  source: string;
  status: "new" | "read" | "replied" | "archived";
  created_at: string;
  updated_at: string;
};

export function toNewsletterSubscriber(dto: NewsletterSubscriberDto): NewsletterSubscriber {
  return {
    id: dto.id,
    email: dto.email,
    name: dto.name,
    source: dto.source,
    status: dto.status,
    created_at: dto.created_at,
    updated_at: dto.updated_at,
  };
}

export function toContactSubmission(dto: ContactSubmissionDto): ContactSubmission {
  return {
    id: dto.id,
    name: dto.name,
    email: dto.email,
    subject: dto.subject,
    message: dto.message,
    source: dto.source,
    status: dto.status,
    created_at: dto.created_at,
    updated_at: dto.updated_at,
  };
}
