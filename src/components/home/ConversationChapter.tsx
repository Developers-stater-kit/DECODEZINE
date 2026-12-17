'use client';

import React from 'react';
import Link from 'next/link';
import { siteData } from '@/utils/data-content';
import { Photo } from '@/components/Photo';
import { Lines } from '@/components/Lines';
import { ConsultationForm } from '@/components/ConsultationForm';

export function ConversationChapter() {
  const { conversation } = siteData;

  return (
    <section id="conversation" data-chapter="conversation" className="pt-16 md:pt-24">
      {/* Founder Introduction */}
      <div className="mx-auto grid max-w-site grid-cols-1 items-center gap-10 px-5 pb-24 md:px-10 lg:grid-cols-12 lg:gap-12 lg:px-14 lg:pb-32">
        <div className="lg:col-span-5" data-speed="0.95">
          <div data-reveal="mask" className="mx-auto max-w-md lg:max-w-none">
            <Photo
              asset={conversation.founderAsset}
              arch
              tag={false}
              className="aspect-[4/5] w-full"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <p className="text-label mb-4">{conversation.label}</p>
          <Lines
            as="h2"
            lines={[
              {
                text: `Led by ${conversation.founderName}.`,
                italicWord: conversation.founderName,
              },
            ]}
            className="text-[clamp(42px,5.6vw,84px)]"
          />
          <p className="text-caption mt-3">{conversation.founderRole}</p>

          <blockquote className="mt-8 font-display text-2xl leading-snug text-display md:text-3xl">
            &ldquo;{conversation.quote}&rdquo;
          </blockquote>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted">
            {conversation.bio}
          </p>

          <Link
            href="/about/"
            className="nav-link-underline mt-8 inline-block text-xs uppercase tracking-[0.18em] text-display"
          >
            About the studio →
          </Link>
        </div>
      </div>

      {/* Full-width Burgundy Consultation Band */}
      <div id="consult" className="bg-burgundy py-20 text-[#F5F0E7] md:py-28">
        <div className="mx-auto grid max-w-site grid-cols-1 gap-12 px-5 md:px-10 lg:grid-cols-12 lg:gap-12 lg:px-14">
          <div className="lg:col-span-5">
            <p className="text-[11px] uppercase tracking-[0.22em] text-sandstone">
              Consultation
            </p>
            <h2 className="mt-4 font-display text-[clamp(44px,5.6vw,78px)] font-normal leading-[0.92] tracking-tight text-[#F5F0E7]">
              Begin with a <em className="italic text-sandstone">conversation.</em>
            </h2>
            <p className="mt-6 max-w-md text-base leading-relaxed text-[#F5F0E7]/85">
              {conversation.consultBody}
            </p>

            <div className="mt-10 space-y-2 text-sm text-[#F5F0E7]/80">
              <p>{siteData.contact.email}</p>
              <p>{siteData.contact.phone}</p>
              <p>{siteData.contact.city}</p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ConsultationForm />
          </div>
        </div>
      </div>
    </section>
  );
}
