import React from 'react';
import { siteData } from '@/utils/data-content';
import { ConsultationForm } from '@/components/ConsultationForm';

export default function ContactPage() {
  const { contact, contactPage } = siteData;

  return (
    <div className="pt-[72px] md:pt-[84px]">
      {/* Burgundy Hero + Form */}
      <section className="bg-burgundy py-20 text-[#F5F0E7] md:py-28">
        <div className="mx-auto grid max-w-site grid-cols-1 gap-12 px-5 md:px-10 lg:grid-cols-12 lg:gap-12 lg:px-14">
          <div className="lg:col-span-5">
            <p className="text-[11px] uppercase tracking-[0.22em] text-sandstone">
              Consultation
            </p>
            <h1 className="mt-4 font-display text-[clamp(48px,6.5vw,92px)] font-normal leading-[0.9] tracking-tight text-[#F5F0E7]">
              {contactPage.headline.before}
              <em className="italic text-sandstone">{contactPage.headline.italic}.</em>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-[#F5F0E7]/85">
              {contactPage.intro}
            </p>

            <dl className="mt-10 grid grid-cols-1 gap-6 border-t border-[#F5F0E7]/20 pt-8 sm:grid-cols-2">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.2em] text-sandstone">Call</dt>
                <dd className="mt-1 text-sm">{contact.phone}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.2em] text-sandstone">Write</dt>
                <dd className="mt-1 text-sm">{contact.email}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.2em] text-sandstone">Visit</dt>
                <dd className="mt-1 text-sm">{contact.address}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.2em] text-sandstone">Hours</dt>
                <dd className="mt-1 text-sm">{contact.hours}</dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7">
            <ConsultationForm />
          </div>
        </div>
      </section>

      {/* Staircase "What happens next" */}
      <section className="mx-auto max-w-site px-5 py-24 md:px-10 lg:px-14 lg:py-28">
        <p className="text-label mb-3">Process</p>
        <h2 className="font-display text-4xl text-display md:text-5xl">What happens next</h2>

        <div className="mt-12 grid grid-cols-1 items-start gap-8 md:grid-cols-3">
          {contactPage.nextSteps.map((step, idx) => (
            <div
              key={step.number}
              style={{ marginTop: idx === 1 ? '56px' : idx === 2 ? '112px' : '0px' }}
              className="border-t border-line pt-6 max-md:!mt-0"
            >
              <p className="text-label">{step.number}</p>
              <h3 className="mt-2 font-display text-3xl text-display">{step.title}</h3>
              <p className="mt-3 text-base leading-relaxed text-muted">{step.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
