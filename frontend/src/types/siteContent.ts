// Type definitions for the site content structure

export interface SiteContent {
  navigation: Navigation;
  footer: Footer;
  homePage: HomePage;
  aboutPage: AboutPage;
  contactPage: ContactPage;
  worksPage: WorksPage;
  projects: Project[];
  streamsPage: StreamsPage;
  streamEvents: StreamEvent[];
  blogPosts: BlogPost[];
  notes: Note[];
  newsletterSubscribers: NewsletterSubscriber[];
  contactSubmissions: ContactSubmission[];
}

export interface Navigation {
  id: string;
  logo: {
    text: string;
    url: string;
    imageUrl?: string;
  };
  menuItems: MenuItem[];
  ctaButton: {
    label: string;
    url: string;
  };
}

export interface MenuItem {
  id: string;
  label: string;
  url: string;
}

export interface Footer {
  id: string;
  logo: {
    text: string;
    url: string;
    imageUrl?: string;
  };
  copyright: string;
  links: FooterLink[];
}

export interface FooterLink {
  id: string;
  label: string;
  url: string;
}

export interface HomePage {
  hero: HeroSection;
  about: AboutSection;
  skills: SkillsSection;
  featuredWorks: FeaturedWorksSection;
  services: ServicesSection;
  stats: StatsSection;
  contactCTA: ContactCTASection;
}

export interface HeroSection {
  id: string;
  badge: string;
  heading: string;
  subtitle: string;
  ctaButton: {
    label: string;
    url: string;
  };
  secondaryButton: {
    label: string;
    url: string;
  };
  image: {
    url: string;
    alt: string;
  };
  socialIcons: SocialIcon[];
}

export interface SocialIcon {
  id: string;
  platform: string;
  url: string;
  icon: string;
}

export interface AboutSection {
  id: string;
  sectionTitle: string;
  name: string;
  role: string;
  bio: string[];
  tools: Tool[];
}

export interface Tool {
  id: string;
  name: string;
  icon?: string;
  category?: string;
}

export interface SkillsSection {
  id: string;
  title: string;
  subtitle: string;
  clusters: SkillCluster[];
}

export interface SkillCluster {
  id: string;
  name: string;
  color: string;
  skills: Skill[];
}

export interface Skill {
  id: string;
  name: string;
  proficiency: number;
}

export interface FeaturedWorksSection {
  id: string;
  title: string;
  subtitle: string;
  projectIds: (string | number)[];
  displaySettings: {
    maxRows: number;
    randomize: boolean;
  };
}

export interface ServicesSection {
  id: string;
  title: string;
  subtitle: string;
  items: Service[];
}

export interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface StatsSection {
  id: string;
  title: string;
  subtitle: string;
  items: Stat[];
}

export interface Stat {
  id: string;
  value: string;
  label: string;
  description: string;
}

export interface ContactCTASection {
  id: string;
  heading: string;
  description: string;
  ctaButton: {
    label: string;
    url: string;
  };
}

export interface AboutPage {
  hero: AboutHeroSection;
  bio: BioSection;
  expertise: ExpertiseSection;
  journey: JourneySection;
  philosophy: PhilosophySection;
  connectCTA: ConnectCTASection;
}

export interface AboutHeroSection {
  id: string;
  avatar: {
    url: string;
    alt: string;
  };
  name: string;
  role: string;
  tagline: string;
}

export interface BioSection {
  id: string;
  paragraphs: string[];
}

export interface ExpertiseSection {
  id: string;
  sectionTitle: string;
  items: ExpertiseCard[];
}

export interface ExpertiseCard {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface JourneySection {
  id: string;
  sectionTitle: string;
  timeline: TimelineEntry[];
}

export interface TimelineEntry {
  id: string;
  year: string;
  title: string;
  company?: string;
  description: string;
}

export interface PhilosophySection {
  id: string;
  quote: string;
  label: string;
}

export interface ConnectCTASection {
  id: string;
  heading: string;
  description: string;
  ctaButton: {
    label: string;
    url: string;
  };
}

export interface ContactPage {
  hero: ContactHeroSection;
  form: ContactFormSection;
  contactInfo: ContactInfoSection;
  map: MapSection;
}

export interface ContactHeroSection {
  id: string;
  label: string;
  headingLines: string[];
  description: string;
}

export interface ContactFormSection {
  id: string;
  title: string;
  fields: FormField[];
  submitButton: {
    label: string;
    loadingLabel: string;
  };
  messages: {
    success: string;
    error: string;
  };
}

export interface FormField {
  id: string;
  name: string;
  label: string;
  type: 'text' | 'email' | 'textarea';
  placeholder: string;
  required: boolean;
  maxLength?: number;
}

export interface ContactInfoSection {
  cards: ContactCard[];
  socialLinks: SocialLink[];
  availability: AvailabilityStatus;
}

export interface ContactCard {
  id: string;
  icon: string;
  label: string;
  value: string;
  link: string | null;
}

export interface SocialLink {
  id: string;
  platform: string;
  url: string;
  icon: string;
}

export interface AvailabilityStatus {
  status: string;
  label: string;
}

export interface MapSection {
  id: string;
  embedUrl: string;
  title: string;
}

export interface WorksPage {
  id: string;
  title: string;
  subtitle: string;
  categories: string[];
}

export interface Project {
  id: string | number;
  title: string;
  category: string;
  year: string;
  thumbnail: {
    url: string;
    alt: string;
  };
  tags: string[];
  links: ProjectLink[];
  overview: {
    description: string;
    client: string;
    duration: string;
    role: string;
  };
  details: {
    challenge: string;
    solution: string;
    results: string[];
  };
  gallery: {
    images: GalleryImage[];
  };
  published: boolean;
  /** Shown in "Selected" at the top of the works page. */
  featured?: boolean;
  /** What kind of work it is: still being built, shipped, or an experiment. */
  status?: ProjectStatus;
  /** Square app icon or logo for list rows and cards. '' = lettered tile. */
  iconUrl?: string;
  /** '#rrggbb' tint for the card and sheet header. '' = derived from the category. */
  accentColor?: string;
}

export type ProjectStatus = 'building' | 'shipped' | 'experiment';

export interface ProjectLink {
  label: string;
  url: string;
}

export interface GalleryImage {
  url: string;
  caption: string;
  /** Website screenshot, phone screen, or a product shot / render you made. */
  type?: 'web' | 'mobile' | 'product';
}

export interface StreamsPage {
  id: string;
  title: string;
  subtitle: string;
  twitchUsername: string;
  tiktokUsername: string;
  youtubeChannel?: string;
}

export interface StreamEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  platform: 'twitch' | 'tiktok' | 'youtube';
  streamUrl?: string;
  description?: string;
  isRecurring: boolean;
  recurringDay?: number;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  date: string;
  excerpt: string;
  content?: string;
  externalUrl?: string;
  tags: string[];
  published: boolean;
}

export interface Note {
  id: string;
  title: string;
  slug: string;
  date: string;
  content: string;
  category?: string;
  published: boolean;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  name: string | null;
  source: string;
  status: 'subscribed' | 'unsubscribed' | 'bounced';
  created_at: string;
  updated_at: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  source: string;
  status: 'new' | 'read' | 'replied' | 'archived';
  created_at: string;
  updated_at: string;
}

export interface NewsletterSubscribeInput {
  email: string;
  name?: string;
  source?: string;
  hp?: string;
}

export interface ContactSubmitInput {
  name: string;
  email: string;
  subject?: string;
  message: string;
  source?: string;
  hp?: string;
}

export interface PaginationResponse<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

export interface CampaignItem {
  kind: 'blog' | 'note';
  id: string;
  slug: string;
  title: string;
}

export interface CampaignDeliveryCounts {
  pending: number;
  sent: number;
  failed: number;
}

export interface NewsletterCampaign {
  id: string;
  subject: string;
  intro: string;
  style: 'teaser' | 'full';
  items: CampaignItem[];
  status: 'draft' | 'sending' | 'sent' | 'failed';
  total_recipients: number;
  sent_count: number;
  failed_count: number;
  created_at: string;
  updated_at: string;
  sent_at?: string | null;
  deliveries?: CampaignDeliveryCounts;
  postalAddressConfigured?: boolean;
}
