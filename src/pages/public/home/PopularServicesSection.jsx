// PopularServicesSection — top-rated services carousel-style grid.

import { motion } from 'framer-motion'
import { Star, MapPin, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { popularServices } from '../../../data/homeData'

const PopularServicesSection = () => {
  return (
    <section className="bg-white py-20 dark:bg-slate-900/40" id="services">
      <div className="container-app">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold sm:text-4xl">Popular services near you</h2>
            <p className="mt-3 text-slate-500 dark:text-slate-400">
              Hand-picked, top-rated, ready to book in your neighborhood.
            </p>
          </div>
          <Link
            to="/services"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300"
          >
            See all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {popularServices.map((service, idx) => (
            <motion.article
              key={service.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ delay: idx * 0.05, duration: 0.4 }}
              whileHover={{ y: -4 }}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft transition hover:shadow-glow dark:border-slate-800 dark:bg-slate-900"
            >
              <div className={`relative h-36 bg-gradient-to-br ${service.accent}`}>
                <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold text-slate-700">
                  {service.badge}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-base font-semibold">{service.title}</h3>
                <p className="mt-1 text-xs text-slate-500">{service.provider}</p>
                <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1 text-amber-500">
                    <Star className="h-3.5 w-3.5 fill-amber-400" />
                    <strong className="text-slate-700 dark:text-slate-200">{service.rating}</strong>
                  </span>
                  <span>· {service.reviews} reviews</span>
                  <span className="inline-flex items-center gap-1">
                    · <MapPin className="h-3.5 w-3.5" /> Nearby
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                  <p className="text-sm">
                    <span className="text-slate-400">From</span>{' '}
                    <strong className="text-base text-slate-900 dark:text-white">
                      ${service.price}
                    </strong>
                  </p>
                  <Link
                    to="/services"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 group-hover:underline dark:text-brand-300"
                  >
                    Book now <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default PopularServicesSection
