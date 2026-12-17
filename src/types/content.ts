export type ToneKey = 'tone1' | 'tone2' | 'tone3';

export interface ImageAsset {
  src?: string;
  alt: string;
  brief: string;
  sample: boolean;
  tone?: ToneKey;
  focal?: string;
  credit?: string;
}

export interface ProjectStoryBlock {
  heading: string;
  body: string;
}

export interface Project {
  slug: string;
  number: string;
  placeholder: boolean;
  title: string;
  type: string;
  city: string;
  year: string;
  area: string;
  scope: string[];
  summary: string;
  cover: ImageAsset;
  thumb: ImageAsset;
  gallery: ImageAsset[];
  materials: string[];
  story: ProjectStoryBlock[];
}

export interface Service {
  number: string;
  title: string;
  shortNote: string;
  description: string;
  linkLabel?: string;
  linkHref?: string;
  variant: 'photo-plate' | 'surface' | 'dark-plan' | 'olive-band' | 'outline-arch';
  asset?: ImageAsset;
}

export interface MaterialItem {
  id: string;
  number: string;
  name: string;
  swatch: string;
  finish: string;
  note: string;
  shape: 'arch' | 'square';
  asset: ImageAsset;
}

export interface Chapter {
  id: string;
  roman: string;
  name: string;
  label: string;
}

export interface CourtyardStage {
  number: string;
  title: string;
  line: string;
  start: number;
  end: number;
}

export interface Pillar {
  title: string;
  body: string;
}

export interface ProcessStep {
  roman: string;
  title: string;
  body: string;
}

export interface SiteData {
  brand: {
    name: string;
    monogram: string;
    concept: string;
    tagline: string;
    sampleNotice: string;
    projectNotice: string;
  };
  contact: {
    email: string;
    phone: string;
    city: string;
    address: string;
    hours: string;
    formEndpoint: string;
    socials: { label: string; href: string }[];
  };
  nav: { label: string; href: string }[];
  chapters: Chapter[];
  hero: {
    label: string;
    lines: { text: string; italicWord?: string }[];
    intro: string;
    primaryCta: string;
    secondaryCta: string;
    caption: string;
    archAsset: ImageAsset;
    detailAsset: ImageAsset;
  };
  statement: {
    chips: ImageAsset[];
  };
  bentoExtras: {
    brassDetail: ImageAsset;
    textileDetail: ImageAsset;
  };
  materialsSection: {
    label: string;
    headlineLines: string[];
    intro: string;
    collage: {
      hands: ImageAsset;
      sandstone: ImageAsset;
      jaali: ImageAsset;
      handloom: ImageAsset;
    };
    beforeAfter: {
      label: string;
      heading: string;
      body: string;
      before: ImageAsset;
      after: ImageAsset;
    };
  };
  conversation: {
    label: string;
    founderName: string;
    founderRole: string;
    quote: string;
    bio: string;
    founderAsset: ImageAsset;
    consultTitle: string;
    consultBody: string;
  };
  about: {
    headline: { before: string; italic: string; after: string };
    story: string[];
    collage: [ImageAsset, ImageAsset];
    pillars: Pillar[];
    processTitle: string;
    process: ProcessStep[];
  };
  contactPage: {
    headline: { before: string; italic: string };
    intro: string;
    nextSteps: { number: string; title: string; body: string }[];
  };
}
