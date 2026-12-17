'use client';

import React, { useState } from 'react';
import { siteData } from '@/utils/data-content';

interface FormValues {
  name: string;
  contact: string;
  city: string;
  projectType: string;
  message: string;
}

const INITIAL: FormValues = {
  name: '',
  contact: '',
  city: '',
  projectType: 'Full residence',
  message: '',
};

export function ConsultationForm() {
  const [values, setValues] = useState<FormValues>(INITIAL);
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [status, setStatus] = useState<{ kind: 'idle' | 'submitting' | 'sent' | 'unconfigured' | 'error'; text?: string }>({
    kind: 'idle',
  });

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormValues, string>> = {};
    if (!values.name.trim()) next.name = 'Please share your name.';
    if (!values.contact.trim()) next.contact = 'Please enter a phone number or email.';
    if (!values.city.trim()) next.city = 'Please share your city.';
    if (!values.message.trim()) next.message = 'Tell us briefly about your space.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const endpoint = siteData.contact.formEndpoint.trim();
    if (!endpoint) {
      setStatus({
        kind: 'unconfigured',
        text: `This form isn't connected yet. Please email ${siteData.contact.email} or call ${siteData.contact.phone}.`,
      });
      return;
    }

    setStatus({ kind: 'submitting' });
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error('Request failed');
      setStatus({
        kind: 'sent',
        text: 'Thank you. Your note has been sent to the studio.',
      });
      setValues(INITIAL);
    } catch {
      setStatus({
        kind: 'error',
        text: `Could not submit right now. Please email ${siteData.contact.email} directly.`,
      });
    }
  };

  const inputClass =
    'w-full border-b border-[#F5F0E7]/35 bg-transparent py-3 text-base text-[#F5F0E7] placeholder:text-[#F5F0E7]/50 focus:border-[#F5F0E7] focus:outline-none';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="consult-name" className="block text-[11px] uppercase tracking-[0.2em] text-[#F5F0E7]/75">
            Name
          </label>
          <input
            id="consult-name"
            type="text"
            value={values.name}
            aria-invalid={Boolean(errors.name)}
            onChange={(e) => setValues({ ...values, name: e.target.value })}
            placeholder="Your full name"
            className={inputClass}
          />
          {errors.name && <p className="mt-1.5 text-xs text-sandstone">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="consult-contact" className="block text-[11px] uppercase tracking-[0.2em] text-[#F5F0E7]/75">
            Phone or email
          </label>
          <input
            id="consult-contact"
            type="text"
            value={values.contact}
            aria-invalid={Boolean(errors.contact)}
            onChange={(e) => setValues({ ...values, contact: e.target.value })}
            placeholder="+91 … or name@domain.com"
            className={inputClass}
          />
          {errors.contact && <p className="mt-1.5 text-xs text-sandstone">{errors.contact}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="consult-city" className="block text-[11px] uppercase tracking-[0.2em] text-[#F5F0E7]/75">
            City
          </label>
          <input
            id="consult-city"
            type="text"
            value={values.city}
            aria-invalid={Boolean(errors.city)}
            onChange={(e) => setValues({ ...values, city: e.target.value })}
            placeholder="Mumbai, Jaipur, Bengaluru…"
            className={inputClass}
          />
          {errors.city && <p className="mt-1.5 text-xs text-sandstone">{errors.city}</p>}
        </div>

        <div>
          <label htmlFor="consult-type" className="block text-[11px] uppercase tracking-[0.2em] text-[#F5F0E7]/75">
            Project type
          </label>
          <select
            id="consult-type"
            value={values.projectType}
            onChange={(e) => setValues({ ...values, projectType: e.target.value })}
            className={`${inputClass} bg-burgundy`}
          >
            <option value="Full residence">Full residence</option>
            <option value="Apartment renovation">Apartment renovation</option>
            <option value="Villa or farmhouse">Villa or farmhouse</option>
            <option value="Decoration & furnishing">Decoration &amp; furnishing</option>
            <option value="Design consultation">Design consultation</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="consult-message" className="block text-[11px] uppercase tracking-[0.2em] text-[#F5F0E7]/75">
          About the space
        </label>
        <textarea
          id="consult-message"
          rows={3}
          value={values.message}
          aria-invalid={Boolean(errors.message)}
          onChange={(e) => setValues({ ...values, message: e.target.value })}
          placeholder="Approximate area, stage of construction and timeline"
          className={inputClass}
        />
        {errors.message && <p className="mt-1.5 text-xs text-sandstone">{errors.message}</p>}
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={status.kind === 'submitting'}
          className="rounded-full bg-[#F5F0E7] px-7 py-3.5 text-xs uppercase tracking-[0.18em] text-burgundy transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {status.kind === 'submitting' ? 'Sending…' : 'Request a conversation →'}
        </button>
      </div>

      {status.text && (
        <p
          role="status"
          className="border-l-2 border-sandstone pl-4 text-sm leading-relaxed text-[#F5F0E7]/90"
        >
          {status.text}
        </p>
      )}
    </form>
  );
}
