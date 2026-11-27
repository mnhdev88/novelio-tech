import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Lock } from 'lucide-react';
import { trackEvent } from '../../utils/analytics';
import { captureLead } from '../../utils/leadCapture';
import { getAttribution } from '../../utils/attribution';

const FORMSPREE_URL = 'https://formspree.io/f/xwpbqpbq';
const SOURCE = 'home-hero';

// Short homepage hero form for paid traffic (OpenAI / ChatGPT ads and others).
// Delivery matches ServiceLeadForm: Formspree reaches the team, captureLead
// mirrors it into the admin Leads inbox. Campaign tags (utm_*, click ids) go
// along with both. On success the visitor is sent to /thank-you, which is the
// URL to count as a conversion in the ad platform.
export default function HeroLeadForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [hp, setHp] = useState('');
  const [smsConsent, setSmsConsent] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.phone.trim()) e.phone = 'Phone number is required';
    else if (form.phone.replace(/\D/g, '').length < 7) e.phone = 'Enter a valid phone number';
    // Phone is required, so SMS consent stays an optional extra: agreeing to
    // texts must never be a condition of sending the form.
    return e;
  };

  const handleChange = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    if (errors[field]) setErrors((er) => ({ ...er, [field]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (hp) { navigate('/thank-you'); return; }
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);

    const attribution = getAttribution();
    const campaignLine = Object.entries(attribution)
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n');

    try {
      const res = await fetch(FORMSPREE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `New homepage lead${attribution.utm_source ? ` (${attribution.utm_source})` : ''}: ${form.name}`,
          name: form.name,
          email: form.email,
          phone: form.phone,
          source: SOURCE,
          sms_consent: smsConsent,
          ...attribution,
        }),
      });
      if (!res.ok) throw new Error('submission failed');
      captureLead('lead', {
        name: form.name,
        email: form.email,
        phone: form.phone,
        message: ['Homepage hero form', campaignLine].filter(Boolean).join('\n'),
        source: SOURCE,
        meta: { sms_consent: smsConsent, ...attribution },
      });
      trackEvent('generate_lead', {
        form: SOURCE,
        campaign_source: attribution.utm_source || '(direct)',
        campaign_name: attribution.utm_campaign || '',
      });
      navigate('/thank-you', { state: { name: form.name.split(' ')[0] } });
    } catch {
      setErrors({ submit: 'Something went wrong. Please try again or email us at info@noveliotech.com.' });
      setSubmitting(false);
    }
  };

  const inputClass = (field) =>
    `w-full bg-white border rounded-lg px-3.5 py-2.5 text-[#0D246A] placeholder-slate-400 focus:outline-none focus:ring-2 transition-all text-base sm:text-[15px] ${
      errors[field] ? 'border-red-500/60 focus:border-red-500 focus:ring-red-500/20' : 'border-slate-200/80 focus:border-brand-purple/60 focus:ring-brand-purple/20'
    }`;
  const labelClass = 'block text-[11px] font-semibold text-[#3F4A6B] uppercase tracking-wider mb-1';

  return (
    <div id="get-started" className="relative bg-white/70 backdrop-blur-sm border border-white/60 rounded-2xl p-5 sm:p-6 shadow-2xl shadow-black/30 w-full max-w-sm mx-auto">
      <h2 className="text-xl font-heading font-700 text-[#0D246A] mb-0.5">Get your free growth plan</h2>
      <p className="text-[#3F4A6B] text-[13px] leading-snug mb-4">
        Tell us where to reach you. We'll reply within one business day.
      </p>

      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        {/* Honeypot: hidden from people, filled by bots. */}
        <div className="absolute -left-[9999px]" aria-hidden="true">
          <label>Leave this empty<input type="text" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} /></label>
        </div>

        <div>
          <label htmlFor={`${SOURCE}-name`} className={labelClass}>Name *</label>
          <input id={`${SOURCE}-name`} type="text" autoComplete="name" value={form.name} onChange={handleChange('name')} placeholder="John Smith" className={inputClass('name')} />
          {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor={`${SOURCE}-email`} className={labelClass}>Email *</label>
          <input id={`${SOURCE}-email`} type="email" autoComplete="email" value={form.email} onChange={handleChange('email')} placeholder="john@company.com" className={inputClass('email')} />
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor={`${SOURCE}-phone`} className={labelClass}>Phone *</label>
          <input id={`${SOURCE}-phone`} type="tel" autoComplete="tel" value={form.phone} onChange={handleChange('phone')} placeholder="+1 (555) 000-0000" className={inputClass('phone')} />
          {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
        </div>

        {form.phone.trim() && (
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={smsConsent}
              onChange={(e) => setSmsConsent(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-slate-300 text-brand-purple focus:ring-brand-purple cursor-pointer shrink-0"
            />
            <span className="text-[11px] text-[#5C6685] leading-snug">
              I agree to receive phone calls and text messages (SMS) from Novelio Technologies about my
              inquiry. Message frequency varies; message and data rates may apply. Reply STOP to opt out,
              HELP for help. (Optional)
            </span>
          </label>
        )}
        {errors.submit && <p className="text-red-500 text-sm">{errors.submit}</p>}

        <button type="submit" disabled={submitting} className="btn-primary w-full justify-center py-3 disabled:opacity-60 disabled:cursor-not-allowed">
          {submitting ? (
            <>
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              Get My Free Plan
            </>
          )}
        </button>

        <p className="flex items-start justify-center gap-1.5 text-center text-[11px] text-[#5C6685] leading-snug">
          <Lock className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
          <span>
            No obligation. We never share your details.{' '}
            <a href="/privacy" className="text-brand-purple hover:underline">Privacy</a>
          </span>
        </p>
      </form>
    </div>
  );
}
