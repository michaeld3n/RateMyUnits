'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { BookPlus, Bug, CircleHelp, Instagram, Lightbulb, Mail, Send } from 'lucide-react';

const TOPICS = [
  { value: 'bug', label: 'Report a bug' },
  { value: 'feature', label: 'Suggest a feature' },
  { value: 'suggest-unit', label: 'Missing unit or university' },
  { value: 'general', label: 'General feedback' },
  { value: 'other', label: 'Something else' },
];

const EMPTY = { name: '', email: '', subject: '', message: '', feedbackType: 'bug' };

export default function ContactPage() {
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');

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
        <ul className="contact-reasons">
          <li><Bug aria-hidden="true" /><span><strong>Something broken?</strong> Tell us the page and what happened.</span></li>
          <li><BookPlus aria-hidden="true" /><span><strong>Missing a unit or university?</strong> Send the unit code and we’ll add it.</span></li>
          <li><Lightbulb aria-hidden="true" /><span><strong>Ideas welcome.</strong> Most new features started as a student’s suggestion.</span></li>
        </ul>
        <nav className="contact-links" aria-label="Other ways to get help">
          <Link href="/faq"><CircleHelp aria-hidden="true" size={17} /> FAQ</Link>
          <Link href="/guidelines"><Mail aria-hidden="true" size={17} /> Community guidelines</Link>
          <a href="https://www.instagram.com/ratemyunits" target="_blank" rel="noreferrer">
            <Instagram aria-hidden="true" size={17} /> @ratemyunits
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
            <label>
              Subject
              <input name="subject" value={form.subject} onChange={update} required maxLength={150} placeholder="A short summary" />
            </label>
            <label>
              Message
              <textarea name="message" value={form.message} onChange={update} required maxLength={5000} rows={6}
                placeholder={form.feedbackType === 'suggest-unit' ? 'University, unit code and unit name' : 'Tell us what’s on your mind…'} />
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
