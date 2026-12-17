import React from 'react';
import { notFound } from 'next/navigation';
import { getProjectBySlug, projectsData } from '@/utils/data-content';
import { ProjectDetailView } from '@/components/projects/ProjectDetailView';

export function generateStaticParams() {
  return projectsData.map((project) => ({ slug: project.slug }));
}

export default function ProjectPage({ params }: { params: { slug: string } }) {
  const project = getProjectBySlug(params.slug);
  if (!project) notFound();
  return <ProjectDetailView project={project} />;
}
