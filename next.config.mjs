import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

/** @type {(phase: string) => import('next').NextConfig} */
export default function nextConfig(phase) {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;
  return {
    distDir: isDev ? '.next-dev' : '.next',
    output: isDev ? undefined : 'export',
    trailingSlash: true,
    images: {
      unoptimized: true,
    },
  };
}
