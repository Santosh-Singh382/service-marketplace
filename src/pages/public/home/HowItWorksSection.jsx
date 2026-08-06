// HowItWorksSection — 3-step explainer.

import { motion } from 'framer-motion'
import { howItWorks } from '../../../data/homeData'

const HowItWorksSection = () => {
  return (
    <section className="bg-slate-100 py-20 dark:bg-slate-900/40" id="how-it-works">
      <div className="container-app">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">How it works</h2>
          <p className="mt-3 text-slate-500 dark:text-slate-400">
            Three simple steps from "I need help" to "Wow, that's done."
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {howItWorks.map((step, idx) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ delay: idx * 0.08, duration: 0.4 }}
              className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-950"
            >
              <span className="absolute -top-4 left-6 inline-flex h-8 items-center justify-center rounded-full bg-brand-600 px-3 text-xs font-semibold text-white">
                Step {step.step}
              </span>
              <h3 className="mt-2 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default HowItWorksSection
