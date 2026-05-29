'use client';

import { useTheme } from '@/contexts/ThemeContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { motion } from 'motion/react';
import Link from 'next/link';

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6, ease: 'easeOut' as const },
};

export default function AboutPage() {
  const { theme } = useTheme();
  const dark = theme === 'dark';

  const border = dark ? 'border-slate-800' : 'border-gray-200';
  const muted  = dark ? 'text-gray-400'   : 'text-gray-500';
  const body   = dark ? 'text-gray-300'   : 'text-gray-700';
  const head   = dark ? 'text-white'      : 'text-gray-900';

  const features = [
    {
      num: '01',
      icon: '🔒',
      title: 'Anonymity',
      desc: "Too many sites make you sign up, only to have your data harvested and your information leaked. The best thing about us is that we collect ZERO personal information; no google, email, etc. We won't have a data breach, and even if the ShinyHunters hack our servers, there is nothing to gain. (Not that we are important enough for them anyways)",
    },
    {
      num: '02',
      icon: '📊',
      title: 'Standardised Review Formula & Verification',
      desc: "People have a different internal scale, depending on the range of numbers they deem 'good' or 'bad'. Although this still exists, we try to minimalize and standardize the overall ratings by using 12 carefully selected criteria for the academic and student life aspects of a unit. By doing this, the overall rating not only reflects the rating of many components (and not just one hot headed component like difficulty of marking), and aims to minimise subjective scale bias.",
    },
    {
      num: '03',
      icon: '💡',
      title: 'Informed Decisions',
      desc: 'For elective courses, browse RateMyUnits to see whether it is a good choice to take a unit or not. For mandatory units, browse the reviews and useful tips provided by past students!',
    },
    {
      num: '04',
      icon: '🤝',
      title: 'Community Driven',
      desc: "RateMyUnits relies on the student community, and each individual's inputs. So join us, review on the site, and help us grow! Any units, universities or other features that you want to suggest? Contact us, and we will respond within a day!",
    },
  ];

  return (
    <div className={`min-h-screen ${dark ? 'bg-slate-950' : 'bg-white'}`}>
      <Header />

      <main className="pt-24 pb-14">
        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className="max-w-6xl mx-auto px-6 md:px-10 mb-8 md:mb-12">
          <motion.p
            {...fadeUp}
            className={`text-xs md:text-sm uppercase tracking-[0.2em] font-semibold mb-1 ${dark ? 'text-blue-400' : 'text-blue-600'}`}
          >
            About RateMyUnits
          </motion.p>
          <motion.h1
            {...fadeUp}
            transition={{ duration: 0.6, delay: 0.05, ease: 'easeOut' }}
            className={`text-3xl md:text-5xl lg:text-6xl font-bold leading-tight tracking-tight mb-6 ${head}`}
          >
            The purpose of RateMy<span className="text-blue-600">Units</span>
          </motion.h1>
        </section>

        <hr className={`border-t ${border} mb-10 md:mb-14`} />

        {/* ── Origin + Vision ──────────────────────────────────── */}
        <section className="max-w-6xl mx-auto px-6 md:px-10 mb-10 md:mb-14">
          <div className="flex flex-col md:flex-row gap-12 md:gap-16 items-start justify-center">
            <motion.div {...fadeUp} className="md:w-[34%] shrink-0">
              <p className={`text-sm md:text-base uppercase tracking-[0.15em] font-semibold mb-4 ${dark ? 'text-blue-400' : 'text-blue-600'}`}>The Origin</p>
              <p className={`text-sm md:text-base leading-relaxed ${body}`}>
                Developed by an engineering student at the University of Sydney, RateMyUnits aims to create a more connected and informed university community. Our mission is to provide current and prospective students with transparent, student-driven insights into academic units, enabling them to make well-informed decisions about their studies through honest reviews and feedback from past and present students.
              </p>
            </motion.div>
            <motion.div {...fadeUp} transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }} className="md:flex-1">
              <p className={`text-sm md:text-base uppercase tracking-[0.15em] font-semibold mb-4 ${dark ? 'text-purple-400' : 'text-purple-600'}`}>The Vision</p>
              <div className={`space-y-4 text-sm md:text-base leading-relaxed ${body}`}>
                <p>
                  A university unit rating platform is not a new concept. However, as a student in Australia, the existing options are either too archaic, poorly maintained, or focused on professors rather than units. RateMyUnits takes a different approach by evaluating units across{' '}
                  <span className={`font-semibold ${dark ? 'text-blue-400' : 'text-blue-600'}`}>12 comprehensive components</span>{' '}
                  that capture the entire student experience, from workload and assessment to teaching quality and real-world applicability.
                </p>
                <p>
                  Most importantly, we focus on{' '}
                  <span className={`font-semibold ${dark ? 'text-purple-400' : 'text-purple-600'}`}>units of study, not individual lecturers</span>. What matters most is the unit structure, content, and overall experience. For all the students on Reddit calling for a centralized platform, RateMyUnits is here to transform your university journey through real past student insights.
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        <hr className={`border-t ${border} mb-8 md:mb-10`} />

        {/* ── Why Choose ───────────────────────────────────────── */}
        <section className="max-w-6xl mx-auto px-6 md:px-10 mb-10 md:mb-14">
          <motion.div {...fadeUp} className="mb-8 md:mb-10">
            <h2 className={`text-2xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-4 ${head}`}>
              Why Choose RateMyUnits?
            </h2>
            <p className={`text-sm md:text-base max-w-2xl leading-relaxed ${body}`}>
              Ideated and created after a realisation for the need of such a site, RateMyUnits is built with the goal of making your university experience just a bit simpler. (Or, for you to seek some petty revenge against a unit that screwed you over...)
            </p>
          </motion.div>

          <div className="space-y-0">
            {features.map((f, i) => (
              <motion.div
                key={f.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08, ease: 'easeOut' }}
                className={`group flex gap-5 md:gap-8 py-5 md:py-6 border-t ${border} last:border-b`}
              >
                {/* Number + Emoji */}
                <div className="flex flex-col items-center gap-1 shrink-0 w-8 pt-0.5">
                  <span className={`text-xs font-mono font-bold ${muted}`}>{f.num}</span>
                  <span className="text-base">{f.icon}</span>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h3 className={`text-base md:text-lg font-semibold mb-2 md:mb-3 ${head}`}>{f.title}</h3>
                  <p className={`text-sm md:text-base leading-relaxed ${body}`}>{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        <hr className={`border-t ${border} mb-8 md:mb-10`} />

        {/* ── Privacy & Legal ──────────────────────────────────── */}
        <section className="max-w-6xl mx-auto px-6 md:px-10 mb-8 md:mb-12">
          <motion.div {...fadeUp} className="flex gap-6 md:gap-10">
            <span className="text-xl md:text-2xl shrink-0 pt-1">⚖️</span>
            <div>
              <h3 className={`text-base md:text-lg font-semibold mb-3 ${head}`}>Privacy & Legal</h3>
              <p className={`text-sm md:text-base leading-relaxed max-w-3xl ${body}`}>
                Our terms of use and policies are written in plain English and cover: what data we collect (e.g., account email, optional enrolment proof, usage analytics), how we use it, retention and deletion options, cookies/tracking, acceptable-use rules, intellectual property, and notice-and-takedown for defamation or copyright. We also outline jurisdiction, and how to contact us for privacy requests. You'll find Privacy Policy, Terms of Use, and Content Guidelines linked in the site footer on every page.
              </p>
            </div>
          </motion.div>
        </section>

        <hr className={`border-t ${border} mb-8 md:mb-10`} />

        {/* ── Get in Touch ─────────────────────────────────────── */}
        <section className="max-w-6xl mx-auto px-6 md:px-10">
          <motion.div {...fadeUp} className="flex flex-col md:flex-row md:items-end md:justify-between gap-8">
            <div>
              <span className="text-2xl md:text-3xl block mb-4">💬</span>
              <h2 className={`text-2xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-4 ${head}`}>
                Get in Touch
              </h2>
              <p className={`text-sm md:text-base max-w-lg leading-relaxed ${muted}`}>
                Have feedback, found a bug, or want to request new units, universities, or features? We&apos;d love to hear from you!
              </p>
              <p className={`text-xs md:text-sm mt-2 ${muted}`}>
                We respond to all inquiries within 24 hours.
              </p>
            </div>
            <div className="shrink-0">
              <Link
                href="/contact"
                className={`inline-flex items-center gap-2 px-6 py-3 rounded-lg font-semibold text-sm md:text-base transition-all duration-200 hover:scale-105 ${
                  dark ? 'bg-white text-slate-900 hover:bg-gray-100' : 'bg-slate-900 text-white hover:bg-slate-700'
                }`}
              >
                Contact Us →
              </Link>
            </div>
          </motion.div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
