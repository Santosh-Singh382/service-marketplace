// ServiceCard — marketplace listing card: image, title, category, price,
// provider, location and a rating placeholder.

import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { MapPin, Star, Clock, ImageOff } from 'lucide-react'
import SaveButton from './SaveButton'
import { distanceLabel } from '../utils/discovery'

const ServiceCard = ({ service, index = 0, distance }) => {
  const cover = service.images?.[0]

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.35 }}
      className="h-full"
    >
      <Link
        to={`/services/${service.id}`}
        className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-soft dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800">
          {cover ? (
            <img
              src={cover}
              alt={service.title}
              loading="lazy"
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-slate-300 dark:text-slate-600">
              <ImageOff className="h-10 w-10" />
            </span>
          )}
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-700 backdrop-blur dark:bg-slate-900/80 dark:text-slate-200">
            {service.category}
          </span>
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-400/90 px-2 py-0.5 text-[11px] font-bold text-amber-950">
            <Star className="h-3 w-3 fill-amber-950" />
            {service.rating || 'New'}
          </span>
          <SaveButton
            serviceId={service.id}
            className="absolute bottom-3 right-3"
          />
        </div>

        <div className="flex flex-1 flex-col gap-2 p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-1 font-semibold text-slate-900 dark:text-white">
              {service.title}
            </h3>
            <p className="shrink-0 text-sm font-bold text-brand-600 dark:text-brand-300">
              ${service.price}
            </p>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">{service.providerName}</p>

          <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" /> {service.location || 'Location on request'}
              {distance != null && (
                <span className="ml-0.5 rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
                  {distanceLabel(distance)}
                </span>
              )}
            </span>
            {service.duration && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {service.duration}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

export default ServiceCard
