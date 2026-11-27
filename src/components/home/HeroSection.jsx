import { useState } from 'react';
import { ArrowRight, Check, Rocket } from 'lucide-react';
import { motion } from 'framer-motion';
import FreeWebsiteModal from '../FreeWebsiteModal';
import BrandMark from '../shared/BrandMark';
import HeroLeadForm from './HeroLeadForm';
import { HOMEPAGE, COMPANY, PHONE_TEL, PHONE_INDIA, PHONE_INDIA_TEL } from '../../data/siteData';

const HERO = HOMEPAGE.hero;

const PROMISES = ['No lock-in', 'No risk', "No charges if you can't see the difference yourself"];

const STATS = [
  { value: '200+', label: 'Businesses Served' },
  { value: '12+', label: 'Years Experience' },
  { value: 'Free', label: 'Growth Audit' },
  { value: '30min', label: 'Avg Audit Time' },
];

export default function HeroSection() {
  const [showOffer, setShowOffer] = useState(false);

  return (
    <section className="on-dark relative overflow-hidden bg-[#081648] text-white pt-28 lg:pt-36">
      {/* Soft light behind the mark so the loop has something to glow against */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 55% 70% at 78% 42%, rgba(19,118,180,0.32) 0%, transparent 70%), radial-gradient(ellipse 40% 50% at 8% 95%, rgba(94,50,140,0.45) 0%, transparent 70%)' }}
      />

      <div className="container-xl relative z-10">
        {/* Three grid items so phones read headline → form → details (the form is
            above the fold for ad traffic). On desktop the headline and details stack
            in the left column and the form spans both rows on the right. */}
        <div className="grid lg:grid-cols-[1.15fr_1fr] lg:grid-rows-[auto_auto] gap-x-12 gap-y-8 lg:gap-y-0 pb-12 lg:pb-16">
          {/* The headline is deliberately not animated in: it is the LCP element. */}
          <div className="order-1 lg:order-none lg:col-start-1 lg:row-start-1 lg:self-end">
            <div className="section-label">{HERO.badge}</div>

            <h1 className="text-[2.75rem] sm:text-6xl xl:text-[4.75rem] font-heading font-800 text-white leading-[1.04] tracking-[-0.02em] mb-6">
              {HERO.headlineBefore}{' '}
              <button
                type="button"
                onClick={() => setShowOffer(true)}
                className="inline p-0 text-[#F0D030] cursor-pointer hover:underline decoration-[5px] underline-offset-8 text-left"
                style={{ font: 'inherit', letterSpacing: 'inherit' }}
              >
                {HERO.headlineHighlight}
              </button>
              {' '}{HERO.headlineAfter}
            </h1>

            <p className="font-heading font-600 text-lg sm:text-xl text-white lg:mb-3">{HERO.tagline}</p>
          </div>

          <div className="order-3 lg:order-none lg:col-start-1 lg:row-start-2">
            <p className="text-base sm:text-lg text-white/80 leading-relaxed max-w-xl mb-9">
              {HERO.subheadline}
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-7 mb-8">
              <button
                type="button"
                onClick={() => setShowOffer(true)}
                className="btn-primary group text-lg px-8 py-4 justify-center cursor-pointer"
              >
                <Rocket className="w-5 h-5" aria-hidden="true" />
                {HERO.ctaLabel}
                <ArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </button>
              <div className="text-sm text-white/80 text-center sm:text-left">
                <p className="mb-1.5">{HERO.callPrompt}</p>
                <ul className="list-none p-0 m-0 space-y-1.5 inline-block text-left">
                  {[
                    { region: 'US', number: COMPANY.phone, href: PHONE_TEL },
                    { region: 'India', number: PHONE_INDIA, href: PHONE_INDIA_TEL },
                  ].filter((p) => p.number).map((p) => (
                    <li key={p.region}>
                      <a href={p.href} className="group inline-flex items-center gap-2 text-white hover:text-[#F0D030] transition-colors">
                        <span className="inline-block min-w-[3.25rem] text-center text-[11px] font-700 uppercase tracking-wider rounded-md px-1.5 py-0.5 bg-white/10 border border-white/20 text-white/90">
                          {p.region}
                        </span>
                        <span className="font-600 underline underline-offset-4">{p.number}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <ul className="flex flex-wrap gap-x-5 gap-y-2 list-none p-0 m-0">
              {PROMISES.map((promise) => (
                <li key={promise} className="inline-flex items-center gap-2 text-sm text-white/90">
                  <Check className="w-4 h-4 text-[#F0D030] flex-shrink-0" strokeWidth={3} aria-hidden="true" />
                  {promise}
                </li>
              ))}
            </ul>
          </div>

          <motion.div
            className="order-2 lg:order-none lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:self-center"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* The animated mark stays as the backdrop; the form floats over it as frosted glass. */}
            <div className="relative">
              <BrandMark className="absolute -inset-x-10 inset-y-0 w-[calc(100%+5rem)] h-full pointer-events-none" />
              <HeroLeadForm />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Proof bar sits on the spectrum, closing the hero like the logo's underline */}
      <div className="relative z-10 border-t border-white/15">
        <div className="container-xl">
          <div className="grid grid-cols-2 lg:grid-cols-4">
            {STATS.map((stat, i) => (
              <div
                key={stat.label}
                className={`py-6 lg:py-7 ${i % 2 === 1 ? 'pl-6 border-l border-white/15' : ''} ${i > 1 ? 'border-t lg:border-t-0 border-white/15' : ''} ${i > 0 ? 'lg:pl-8 lg:border-l lg:border-white/15' : ''}`}
              >
                <div className="font-heading font-800 text-3xl lg:text-4xl text-white leading-none">{stat.value}</div>
                <div className="text-sm text-white/75 mt-2">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="spectrum-strip relative z-10" style={{ height: 6 }} />

      {showOffer && <FreeWebsiteModal onClose={() => setShowOffer(false)} />}
    </section>
  );
}
