import { Link, useLocation } from 'react-router-dom';
import { Check, ArrowRight, Phone } from 'lucide-react';
import SEO from '../components/SEO';
import { COMPANY, PHONE_TEL } from '../data/siteData';

// Landing spot after the homepage hero form. Ad platforms count a visit to
// /thank-you as a conversion, so it is noindex and kept out of the sitemap.
export default function ThankYouPage() {
  const { state } = useLocation();
  const firstName = state?.name;

  return (
    <main className="on-dark bg-[#081648] text-white min-h-screen pt-32 pb-24">
      <SEO title="Thank You" description="Thanks for contacting Novelio Technologies." canonical="/thank-you" noindex />
      <div className="container-xl max-w-2xl text-center">
        <div className="w-16 h-16 rounded-full bg-[#F0D030] flex items-center justify-center mx-auto mb-6">
          <Check className="w-8 h-8 text-[#081648]" strokeWidth={3} aria-hidden="true" />
        </div>
        <h1 className="text-4xl sm:text-5xl font-heading font-800 mb-4">
          Thanks{firstName ? `, ${firstName}` : ''}. We've got your request.
        </h1>
        <p className="text-lg text-white/80 leading-relaxed mb-10">
          Someone from our team will reach out within one business day with your free growth plan.
          Want to talk sooner? Give us a call.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a href={PHONE_TEL} className="btn-primary justify-center px-8 py-4">
            <Phone className="w-5 h-5" aria-hidden="true" />
            Call {COMPANY.phone}
          </a>
          <Link to="/services" className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl border border-white/25 text-white hover:bg-white/10 transition-colors">
            See our services
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </main>
  );
}
