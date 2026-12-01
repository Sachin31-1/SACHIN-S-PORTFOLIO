export interface Project {
  title: string;
  slug: string;
  category: string;
  year: string;
  image: string;
  alt: string;
  tags: string[];
  description: string;
  githubUrl?: string;
  liveUrl?: string;
  metrics?: string[];
  client?: string;
}

export interface ProjectBarrelGalleryProps {
  projects?: Project[];
}
