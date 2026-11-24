import SEO from '../../components/SEO';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, Check, Search, BarChart3, MapPin, ClipboardCheck,
  MousePointerClick, LayoutTemplate, Phone, FileText, ShoppingCart,
  Store, Globe, Wallet, ChevronDown, ChevronUp,
} from 'lucide-react';
import CTABanner from '../../components/home/CTABanner';
import ServiceLeadForm from '../../components/services/ServiceLeadForm';
import TestimonialsSection from '../../components/home/TestimonialsSection';
import { useState } from 'react';
import { SERVICES, CALENDLY_LINK } from '../../data/siteData';

// Copy source: "Novelio Technologies google add.docx" (Google Ads service brief).
// Primary keyword: "google ads for small business". The informational guide at
// /blog/google-ads-small-business targets the same topic, so the two pages link
// to each other and this one stays the commercial (service) page.

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay },
  viewport: { once: true },
});

const OUTCOMES = [
  { icon: Phone, title: 'Phone Calls', desc: 'Call-focused ads and call tracking for customers ready to talk.' },
  { icon: FileText, title: 'Quote Requests', desc: 'Ads that send people to pages built to collect quote requests.' },
  { icon: Globe, title: 'Website Inquiries', desc: 'Form submissions and bookings, tracked as conversions.' },
  { icon: ShoppingCart, title: 'Online Sales', desc: 'Campaigns measured on purchases and conversion value.' },
];

const SERVICES_LIST = [
  {
    icon: ClipboardCheck,
    title: 'Google Ads Account Setup and Campaign Audits',
    paragraphs: [
      'We set up new Google Ads accounts and review existing campaigns to identify setup issues, inefficient spending, and opportunities for improvement. This includes campaign structure, budget configuration, bidding strategies, location targeting, and conversion settings.',
    ],
    link: { href: '#google-ads-audit-form', label: 'Request a free account audit' },
    color: 'from-violet-600 to-purple-600',
  },
  {
    icon: Search,
    title: 'Keyword Research and Selection',
    paragraphs: [
      'We identify relevant keywords based on what potential customers search for when looking for your products or services. Our research considers search intent, commercial relevance, competition, and estimated costs.',
      'We also organize keywords into relevant ad groups and identify negative keywords to help prevent advertisements from appearing for unrelated searches.',
    ],
    color: 'from-indigo-500 to-blue-600',
  },
  {
    icon: MousePointerClick,
    title: 'Google Search Ads Management',
    paragraphs: [
      'Our Search Ads management focuses on connecting your advertisements with customers actively searching for your offerings. We create relevant ad groups, write compelling headlines and descriptions, configure ad assets, and monitor search terms.',
      'We regularly review campaign performance and make adjustments to targeting, keywords, and advertisements to improve relevance and reduce unnecessary spending.',
    ],
    color: 'from-blue-500 to-cyan-500',
  },
  {
    icon: MapPin,
    title: 'Local Google Ads Campaigns',
    paragraphs: [
      'For businesses serving specific cities or geographical areas, location targeting is essential. We create campaigns around your actual service locations and target customers searching for relevant services nearby.',
      'This includes geographical targeting, location-specific keywords, local ad messaging, call-focused campaigns, and performance monitoring by location.',
    ],
    link: { to: '/services/google-business-profile', label: 'Pair it with Google Business Profile management' },
    color: 'from-amber-500 to-orange-500',
  },
  {
    icon: LayoutTemplate,
    title: 'Landing Page Optimization',
    paragraphs: [
      'Getting clicks is not enough if your website does not encourage visitors to take action. We review landing pages to ensure they match the advertisements and provide a clear next step.',
      'Our recommendations cover service information, contact forms, calls to action, mobile usability, page speed, and trust signals that help visitors feel confident contacting your business.',
    ],
    link: { to: '/services/website-development', label: 'See our website development service' },
    color: 'from-emerald-500 to-teal-600',
  },
  {
    icon: BarChart3,
    title: 'Conversion Tracking and Campaign Optimization',
    paragraphs: [
      'We configure conversion tracking to measure valuable customer actions, including phone calls, inquiry submissions, appointment bookings, and online purchases where applicable.',
      'We also monitor search terms, advertising costs, keyword performance, and conversion data. These insights help us identify underperforming areas and make informed campaign improvements.',
    ],
    color: 'from-slate-500 to-blue-600',
  },
];

const BUSINESS_TYPES = [
  {
    icon: MapPin,
    title: 'Local Service Businesses',
    desc: 'We may prioritize Search campaigns targeting service-related searches and phone inquiries.',
  },
  {
    icon: Store,
    title: 'Retailers',
    desc: 'Search and Shopping campaigns may be more appropriate for reaching buyers looking for your products.',
  },
  {
    icon: ShoppingCart,
    title: 'Online Businesses',
    desc: 'Campaigns focused on website purchases and conversion value may deliver the most benefit.',
  },
];

const PROCESS = [
  {
    step: '01',
    title: 'Understand Your Business',
    desc: 'We learn about your products or services, ideal customers, competitors, target locations, and advertising goals.',
  },
  {
    step: '02',
    title: 'Build Your Strategy',
    desc: 'We conduct keyword research, review competition, identify campaign opportunities, and recommend a suitable structure and budget.',
  },
  {
    step: '03',
    title: 'Launch Your Campaigns',
    desc: 'We configure targeting, create advertisements, set up conversion tracking, and review campaigns before launch.',
  },
  {
    step: '04',
    title: 'Monitor and Optimize',
    desc: 'We review search terms, conversions, spending, and ad performance to identify opportunities for improvement.',
  },
  {
    step: '05',
    title: 'Measure Performance',
    desc: 'We provide campaign updates covering advertising expenditure, tracked conversions, performance, and recommended next steps.',
  },
];

const FAQS = [
  { q: 'Are Google Ads worth it for small businesses?', a: 'Google Ads can help small businesses reach potential customers actively searching for their products or services. Results depend on campaign targeting, competition, advertising budget, and website conversion performance.' },
  { q: 'How much should a small business spend on Google Ads?', a: 'There is no fixed budget for every business. Advertising costs depend on your industry, keyword competition, target locations, and business objectives. A suitable budget should be established after evaluating these factors.' },
  { q: 'How long does it take for Google Ads to generate leads?', a: 'Campaigns can start receiving impressions and clicks shortly after launch. However, generating consistent, qualified leads requires monitoring and optimization. Results vary depending on search demand, competition, targeting, and landing page quality.' },
  { q: 'Which Google Ads campaign type is best for small businesses?', a: 'Search campaigns can be a good starting point when customers actively search for your products or services. Shopping, Display, Video, and Performance Max campaigns may also be suitable depending on your business model and advertising goals.' },
  { q: 'Can Google Ads help my business get more phone calls?', a: 'Yes. Google Ads offers call-focused advertising features that encourage potential customers to contact your business. Call conversion tracking can also help measure the calls generated through your campaigns.' },
];

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="glass-card gradient-border rounded-xl overflow-hidden">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="w-full flex items-center justify-between p-5 text-left gap-4">
        <span className="text-[#0D246A] font-medium text-[15px]">{q}</span>
        {open
          ? <ChevronUp className="w-5 h-5 text-brand-purple flex-shrink-0" />
          : <ChevronDown className="w-5 h-5 text-[#5C6685] flex-shrink-0" />}
      </button>
      {open && (
        <div className="px-5 pb-5 pt-0 border-t border-slate-200">
          <p className="text-[#3F4A6B] text-sm leading-relaxed pt-4">{a}</p>
        </div>
      )}
    </div>
  );
}

const PAGE_URL = 'https://www.noveliotech.com/services/google-ads';

const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Service',
      name: 'Google Ads Services for Small Businesses',
      description: 'Google Ads management for small businesses: account setup and audits, keyword research, Search Ads management, local campaigns, landing page optimization, and conversion tracking.',
      provider: {
        '@type': 'LocalBusiness',
        '@id': 'https://www.noveliotech.com/#business',
        name: 'Novelio Technologies LLC',
        url: 'https://www.noveliotech.com',
      },
      areaServed: { '@type': 'Country', name: 'United States' },
      serviceType: 'Google Ads Management',
      url: PAGE_URL,
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.noveliotech.com' },
        { '@type': 'ListItem', position: 2, name: 'Services', item: 'https://www.noveliotech.com/services' },
        { '@type': 'ListItem', position: 3, name: 'Google Ads', item: PAGE_URL },
      ],
    },
    {
      '@type': 'FAQPage',
      mainEntity: FAQS.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ],
};

const linkClass = 'inline-flex items-center gap-1.5 mt-4 text-sm font-medium text-[#42499D] hover:text-[#0D246A] transition-colors';

export default function GoogleAdsPage() {
  return (
    <main className="pt-20">
      <SEO
        title="Google Ads Services for Small Businesses"
        description="Get professional Google Ads services for small businesses. We manage campaigns, track conversions, and help attract relevant customers within your budget."
        canonical="/services/google-ads"
        schema={schema}
      />

      {/* ── Hero ── */}
      <section className="section-pad relative overflow-hidden bg-dark">
        <div className="orb orb-blue w-[500px] h-[500px] -top-48 -left-48 opacity-15" />
        <div className="orb orb-purple w-[400px] h-[400px] top-0 -right-32 opacity-10" />
        <div className="dot-grid absolute inset-0 opacity-40" />
        <div className="container-xl relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }}>
              <div className="flex items-center gap-2 text-sm text-[#5C6685] mb-6">
                <Link to="/" className="hover:text-[#0D246A] transition-colors">Home</Link>
                <span>/</span>
                <Link to="/services" className="hover:text-[#0D246A] transition-colors">Services</Link>
                <span>/</span>
                <span className="text-[#0D246A]">Google Ads</span>
              </div>
              <div className="section-label mb-4">Google Ads Management</div>
              <h1 className="text-4xl lg:text-6xl font-heading font-800 text-[#0D246A] mb-6 leading-tight">
                Google Ads Services for{' '}
                <span className="gradient-text">Small Businesses</span>
              </h1>
              <p className="text-[#0D246A] text-lg font-heading font-600 mb-4">
                Reach More Customers. Generate Qualified Leads. Make Your Advertising Budget Count.
              </p>
              <p className="text-[#3F4A6B] text-lg leading-relaxed mb-4">
                Running a small business means making every marketing investment count. You need
                advertising that reaches people who are genuinely interested in your products or
                services, not just campaigns that generate clicks without inquiries.
              </p>
              <p className="text-[#3F4A6B] text-base leading-relaxed mb-8">
                Our Google Ads services for small businesses help you reach potential customers actively
                searching for what you offer. From keyword research and campaign setup to ad management
                and conversion tracking, we develop advertising strategies around your business goals,
                target audience, and available budget.
              </p>
              <div className="grid grid-cols-2 gap-3 mb-8">
                {['Account Setup & Audits', 'Keyword Research', 'Search Ads Management', 'Local Campaigns', 'Landing Page Optimization', 'Conversion Tracking'].map((f) => (
                  <div key={f} className="flex items-center gap-2 text-[#3F4A6B] text-sm">
                    <Check className="w-4 h-4 bg-gradient-to-br from-pink-500 to-orange-500 text-white rounded-full p-0.5 flex-shrink-0" />
                    {f}
                  </div>
                ))}
              </div>
              <a {...CALENDLY_LINK} className="btn-ghost">Prefer to Talk? Book a Call</a>
            </motion.div>

            <motion.div id="google-ads-audit-form" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.2 }} className="relative scroll-mt-28">
              <div className="w-full h-full rounded-3xl bg-gradient-to-br from-pink-500 to-orange-500 opacity-10 absolute inset-0 blur-3xl" />
              <div className="relative">
                <ServiceLeadForm
                  source="google-ads-hero"
                  service="Google Ads"
                  title="Get a Free Google Ads Audit"
                  subtitle="Already running ads? We'll review your account and send you the biggest issues and opportunities we find. Starting out? We'll suggest where to begin. No obligation."
                  goals={['Audit my existing Google Ads account', 'Launch my first campaign', 'More phone calls', 'More quote requests and inquiries', 'More online sales', 'Not sure yet']}
                  submitLabel="Get My Free Google Ads Audit"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Results-focused management ── */}
      <section className="section-pad bg-[#F3F2EC] relative overflow-hidden">
        <div className="container-xl">
          <motion.div {...fadeUp()} className="text-center mb-14">
            <div className="section-label mx-auto mb-4">Our Approach</div>
            <h2 className="text-4xl font-heading font-700 text-[#0D246A] mb-4">
              Professional Google Ads Management <span className="gradient-text">for Small Businesses</span>
            </h2>
            <div className="text-[#3F4A6B] text-lg max-w-3xl mx-auto space-y-4">
              <p>
                Google Ads gives your business an opportunity to appear when potential customers search
                for relevant products and services. However, launching advertisements is only the first
                step. Campaign structure, keyword selection, location targeting, ad messaging, and
                conversion tracking all influence advertising performance.
              </p>
              <p>
                Our approach focuses on understanding your business before recommending a campaign
                strategy. We identify relevant search opportunities, develop targeted advertisements, and
                monitor campaign performance to find areas for improvement.
              </p>
            </div>
          </motion.div>

          <motion.p {...fadeUp(0.1)} className="text-center text-[#0D246A] font-heading font-600 text-lg max-w-3xl mx-auto mb-10">
            Instead of focusing only on clicks and impressions, we prioritize valuable customer actions.
            Whether you want more phone calls, quote requests, website inquiries, or online sales, we
            build campaigns focused on meaningful business results.
          </motion.p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {OUTCOMES.map((o, i) => (
              <motion.div key={o.title} {...fadeUp(i * 0.1)}
                className="glass-card gradient-border rounded-2xl p-6 text-center group hover:-translate-y-1 hover:shadow-glow transition-all duration-300">
                <div className="w-12 h-12 mx-auto rounded-xl bg-gradient-to-br from-pink-500 to-orange-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <o.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-[#0D246A] font-heading font-600 text-base mb-1">{o.title}</h3>
                <p className="text-[#3F4A6B] text-sm leading-snug">{o.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Services ── */}
      <section className="section-pad bg-dark relative overflow-hidden">
        <div className="orb orb-blue w-[400px] h-[400px] -top-32 -right-32 opacity-10" />
        <div className="container-xl relative z-10">
          <motion.div {...fadeUp()} className="text-center mb-16">
            <div className="section-label mx-auto mb-4">What's Included</div>
            <h2 className="text-4xl font-heading font-700 text-[#0D246A] mb-4">
              Our Google Ads <span className="gradient-text">Services</span>
            </h2>
            <p className="text-[#3F4A6B] text-lg max-w-2xl mx-auto">
              From the first keyword to the last conversion, every part of your campaigns is planned,
              built, and reviewed with your business goals in mind.
            </p>
          </motion.div>
          <div className="grid lg:grid-cols-2 gap-5">
            {SERVICES_LIST.map((item, i) => (
              <motion.div key={item.title} {...fadeUp((i % 2) * 0.07)}
                className="glass-card gradient-border rounded-2xl p-7 group hover:-translate-y-1 hover:shadow-glow transition-all duration-300">
                <div className="flex items-center gap-4 mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                    <item.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-[#0D246A] font-heading font-600 text-lg leading-snug">
                    <span className="text-[#42499D] mr-1.5">{i + 1}.</span>{item.title}
                  </h3>
                </div>
                {item.paragraphs.map((p, j) => (
                  <p key={j} className="text-[#3F4A6B] text-sm leading-relaxed mb-3 last:mb-0">{p}</p>
                ))}
                {item.link?.to && (
                  <Link to={item.link.to} className={linkClass}>
                    {item.link.label}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
                {item.link?.href && (
                  <a href={item.link.href} className={linkClass}>
                    {item.link.label}
                    <ArrowRight className="w-4 h-4" />
                  </a>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Budget-based strategy ── */}
      <section className="section-pad bg-[#F3F2EC] relative overflow-hidden">
        <div className="container-xl">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            <motion.div {...fadeUp()}>
              <div className="section-label mb-4">Your Budget</div>
              <h2 className="text-4xl font-heading font-700 text-[#0D246A] mb-6">
                Google Ads Strategies <span className="gradient-text">Built Around Your Budget</span>
              </h2>
              <p className="text-[#3F4A6B] text-base leading-relaxed mb-4">
                Every small business has different advertising requirements. Your campaign strategy
                should reflect your industry, competition, target customers, and business objectives.
              </p>
              <p className="text-[#3F4A6B] text-base leading-relaxed mb-8">
                We consider these factors before recommending campaign types, targeting options, and
                advertising budgets.
              </p>
              <div className="rounded-2xl bg-gradient-to-br from-[#0D246A] to-[#081648] p-6 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0">
                  <Wallet className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-white font-heading font-600 mb-1">Transparent costs</p>
                  <p className="text-white/75 text-sm leading-relaxed">
                    Your advertising spend is separate from campaign management fees, so you understand
                    the investment involved before getting started.
                  </p>
                </div>
              </div>
            </motion.div>

            <div className="space-y-4">
              {BUSINESS_TYPES.map((b, i) => (
                <motion.div key={b.title} {...fadeUp(0.1 + i * 0.1)}
                  className="glass-card gradient-border rounded-2xl p-6 flex items-start gap-5 group hover:-translate-y-1 hover:shadow-glow transition-all duration-300">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-pink-500 to-orange-500 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                    <b.icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-[#0D246A] font-heading font-600 text-base mb-1">{b.title}</h3>
                    <p className="text-[#3F4A6B] text-sm leading-relaxed">{b.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Process ── */}
      <section className="section-pad bg-dark relative overflow-hidden">
        <div className="container-lg">
          <motion.div {...fadeUp()} className="text-center mb-16">
            <div className="section-label mx-auto mb-4">How We Work</div>
            <h2 className="text-4xl font-heading font-700 text-[#0D246A] mb-4">
              Our Google Ads <span className="gradient-text">Management Process</span>
            </h2>
          </motion.div>
          <div className="space-y-5">
            {PROCESS.map((step, i) => (
              <motion.div key={step.step} {...fadeUp(i * 0.1)}
                className="glass-card gradient-border rounded-2xl p-7 group hover:shadow-glow transition-all duration-300">
                <div className="flex flex-col sm:flex-row gap-6 items-start">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500 to-orange-500 flex items-center justify-center shadow-glow flex-shrink-0 group-hover:scale-110 transition-transform">
                    <span className="text-white font-heading font-800 text-sm">{step.step}</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-[#0D246A] font-heading font-700 text-lg mb-2">
                      Step {i + 1}: {step.title}
                    </h3>
                    <p className="text-[#3F4A6B] text-sm leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Get started ── */}
      <section className="section-pad-sm bg-white">
        <div className="container-xl">
          <motion.div
            {...fadeUp()}
            className="rounded-2xl bg-gradient-to-br from-[#0D246A] to-[#081648] p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left"
          >
            <div>
              <h2 className="text-white font-heading font-700 text-2xl mb-3">
                Get Started With Google Ads Services for Your Small Business
              </h2>
              <p className="text-white/70 text-sm sm:text-base max-w-2xl leading-relaxed mb-3">
                You do not need a large marketing department to advertise effectively on Google. You need
                a clear strategy, relevant campaigns, accurate conversion tracking, and consistent
                optimization.
              </p>
              <p className="text-white/70 text-sm sm:text-base max-w-2xl leading-relaxed">
                Whether you are launching your first campaign or looking to improve an existing Google Ads
                account, we can help you develop an advertising strategy aligned with your business goals.
                Contact us today to discuss your advertising requirements and find out how Google Ads can
                support your business growth.
              </p>
            </div>
            <div className="shrink-0 flex flex-col sm:flex-row md:flex-col gap-3">
              <a
                href="#google-ads-audit-form"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white text-[#0D246A] text-sm font-semibold hover:bg-slate-100 transition-all"
              >
                Get a Free Google Ads Audit
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                {...CALENDLY_LINK}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl border border-white/30 text-white text-sm font-semibold hover:bg-white/10 transition-all"
              >
                Book a Free Consultation
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="section-pad bg-dark relative overflow-hidden">
        <div className="container-lg">
          <motion.div {...fadeUp()} className="text-center mb-12">
            <div className="section-label mx-auto mb-4">FAQs</div>
            <h2 className="text-4xl font-heading font-700 text-[#0D246A] mb-4">
              Frequently Asked <span className="gradient-text">Questions</span>
            </h2>
          </motion.div>
          <div className="space-y-3 max-w-3xl mx-auto">
            {FAQS.map((faq, i) => (
              <motion.div key={faq.q} {...fadeUp(i * 0.08)}>
                <FAQItem q={faq.q} a={faq.a} />
              </motion.div>
            ))}
          </div>
          <p className="text-center text-[#3F4A6B] text-sm mt-8 max-w-3xl mx-auto">
            Want to learn more first? Read{' '}
            <Link to="/blog/google-ads-small-business" className="text-[#42499D] font-medium hover:text-[#0D246A] transition-colors">
              our complete Google Ads guide for small businesses
            </Link>{' '}
            or compare{' '}
            <Link to="/blog/seo-vs-google-ads" className="text-[#42499D] font-medium hover:text-[#0D246A] transition-colors">
              SEO vs Google Ads
            </Link>.
          </p>
        </div>
      </section>

      {/* ── Other Services ── */}
      <section className="section-pad-sm bg-[#F3F2EC]">
        <div className="container-xl">
          <motion.div {...fadeUp()} className="text-center mb-8">
            <h3 className="text-2xl font-heading font-700 text-[#0D246A]">Explore Our Other Services</h3>
          </motion.div>
          <div className="flex flex-wrap gap-3 justify-center">
            {SERVICES.filter((s) => s.id !== 'google-ads' && !['email-marketing', 'email-validator'].includes(s.id)).map((s) => (
              <Link key={s.id} to={s.slug}
                className="glass-card gradient-border rounded-full px-5 py-2.5 text-sm font-medium text-[#3F4A6B] hover:text-[#0D246A] hover:shadow-glow transition-all">
                {s.short}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <TestimonialsSection />
      <CTABanner />
    </main>
  );
}
