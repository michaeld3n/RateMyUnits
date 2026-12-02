'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { BookPlus, Bug, CircleHelp, Instagram, Lightbulb, Mail, School, Send } from 'lucide-react';

const TOPICS = [
  { value: 'bug', label: 'Report a bug' },
  { value: 'feature', label: 'Suggest a feature' },
  { value: 'suggest-unit', label: 'Add a unit' },
  { value: 'suggest-uni', label: 'Add a university' },
  { value: 'report', label: 'Report a review or resource' },
  { value: 'general', label: 'General feedback' },
  { value: 'other', label: 'Something else' },
];

const EMPTY = { name: '', email: '', subject: '', message: '', feedbackType: 'bug', university: '', unitCode: '' };

export default function ContactPage() {
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');
  const isRequest = form.feedbackType === 'suggest-unit' || form.feedbackType === 'suggest-uni';

  // Links like /contact?topic=suggest-uni preselect the topic.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const topic = params.get('topic');
    if (topic && TOPICS.some((t) => t.value === topic))
      setForm((f) => ({
        ...f,
        feedbackType: topic,
        // Report links carry the item's details so the student only adds a reason.
        subject: (params.get('subject') || f.subject).slice(0, 150),
        message: (params.get('message') || f.message).slice(0, 5000),
      }));
  }, []);
  const pick = (topic: string) => {
    setForm((f) => ({ ...f, feedbackType: topic }));
    setState('idle');
    document.getElementById('contact-form-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const update = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault();
    setState('sending');
    setError('');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (response.ok) {
        setState('sent');
        setForm(EMPTY);
        return;
      }
      const body = await response.json().catch(() => ({}));
      setError(body.error || 'Your message could not be sent. Please try again.');
    } catch {
      setError('Your message could not be sent. Check your connection and try again.');
    }
    setState('error');
  }

  return (
    <main className="nd-page contact-page">
      <section className="contact-intro">
        <h1>Get in touch</h1>
        <p className="nd-lede">
          Found a bug, missing a unit, or have an idea? Every message goes straight to the
          RateMyUnits team.
        </p>
        <div className="contact-quick" role="group" aria-label="Choose a topic">
          <button type="button" onClick={() => pick('suggest-uni')} aria-pressed={form.feedbackType === 'suggest-uni'}>
            <School aria-hidden="true" /><strong>Add my university</strong><span>Tell us which university to cover next.</span>
          </button>
          <button type="button" onClick={() => pick('suggest-unit')} aria-pressed={form.feedbackType === 'suggest-unit'}>
            <BookPlus aria-hidden="true" /><strong>Add a unit</strong><span>Missing a unit code? We’ll add it to the catalogue.</span>
          </button>
          <button type="button" onClick={() => pick('bug')} aria-pressed={form.feedbackType === 'bug'}>
            <Bug aria-hidden="true" /><strong>Report a problem</strong><span>Tell us the page and what happened.</span>
          </button>
          <button type="button" onClick={() => pick('feature')} aria-pressed={form.feedbackType === 'feature'}>
            <Lightbulb aria-hidden="true" /><strong>Suggest an idea</strong><span>Most new features started as a student’s idea.</span>
          </button>
        </div>
        <h2 className="contact-subhead">Other ways to reach us</h2>
        <nav className="contact-links" aria-label="Other ways to get help">
          <Link href="/faq"><CircleHelp aria-hidden="true" size={17} /> FAQ</Link>
          <Link href="/guidelines"><Mail aria-hidden="true" size={17} /> Community guidelines</Link>
          <a href="https://www.instagram.com/ratemyunits" target="_blank" rel="noreferrer">
            <Instagram aria-hidden="true" size={17} /> DM us on Instagram
          </a>
        </nav>
      </section>

      <section className="nd-panel contact-form-panel" aria-labelledby="contact-form-title">
        <h2 id="contact-form-title">Send a message</h2>
        {state === 'sent' ? (
          <div className="contact-sent" role="status">
            <Send aria-hidden="true" />
            <h3>Message sent</h3>
            <p>Thanks! We read every message and will reply to your email if needed.</p>
            <button type="button" className="nd-primary" onClick={() => setState('idle')}>
              Send another
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="nd-form contact-form">
            <label>
              What’s this about?
              <select name="feedbackType" value={form.feedbackType} onChange={update} required>
                {TOPICS.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </label>
            <div className="contact-pair">
              <label>
                Your name
                <input name="name" value={form.name} onChange={update} required maxLength={100} autoComplete="name" />
              </label>
              <label>
                Your email
                <input type="email" name="email" value={form.email} onChange={update} required maxLength={200} autoComplete="email" />
              </label>
            </div>
            {isRequest && (
              <div className="contact-pair">
                <label>
                  University
                  <input name="university" value={form.university} onChange={update} maxLength={120}
                    required={form.feedbackType === 'suggest-uni'} placeholder="e.g. Monash University" />
                </label>
                <label>
                  {form.feedbackType === 'suggest-uni' ? 'Units to start with (optional)' : 'Unit code'}
                  <input name="unitCode" value={form.unitCode} onChange={update} maxLength={120}
                    required={form.feedbackType === 'suggest-unit'} placeholder="e.g. FIT1045" />
                </label>
              </div>
            )}
            <label>
              Subject
              <input name="subject" value={form.subject} onChange={update} required maxLength={150} placeholder="A short summary" />
            </label>
            <label>
              Message
              <textarea name="message" value={form.message} onChange={update} required maxLength={5000} rows={6}
                placeholder={isRequest ? 'Unit name, degree, or anything that helps us add it' : 'Tell us what’s on your mind…'} />
            </label>
            <button type="submit" className="nd-primary" disabled={state === 'sending'}>
              <Send aria-hidden="true" size={16} /> {state === 'sending' ? 'Sending…' : 'Send message'}
            </button>
            {state === 'error' && <p role="alert" className="contact-error">{error}</p>}
          </form>
        )}
      </section>
    </main>
  );
}
