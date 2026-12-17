import siteRaw from '@/data/site.json';
import projectsRaw from '@/data/projects.json';
import servicesRaw from '@/data/services.json';
import materialsRaw from '@/data/materials.json';
import courtyardRaw from '@/data/courtyard.json';
import type {
  CourtyardStage,
  ImageAsset,
  MaterialItem,
  Project,
  Service,
  SiteData,
} from '@/types/content';

export const siteData = siteRaw as SiteData;
export const projectsData = projectsRaw as Project[];
export const servicesData = servicesRaw as Service[];
export const materialsData = materialsRaw as MaterialItem[];
export const courtyardData = courtyardRaw as {
  label: string;
  headlineBefore: string;
  headlineItalic: string;
  headlineAfter: string;
  finalCaptionBefore: string;
  finalCaptionItalic: string;
  finalAsset: ImageAsset;
  stages: CourtyardStage[];
};

export function getProjectBySlug(slug: string): Project | undefined {
  return projectsData.find((p) => p.slug === slug);
}

export function getNextProject(currentSlug: string): Project {
  const index = projectsData.findIndex((p) => p.slug === currentSlug);
  const nextIndex = index === -1 ? 0 : (index + 1) % projectsData.length;
  return projectsData[nextIndex];
}

export function getMaterialsByIds(ids: string[]): MaterialItem[] {
  return ids
    .map((id) => materialsData.find((m) => m.id === id))
    .filter((item): item is MaterialItem => Boolean(item));
}
