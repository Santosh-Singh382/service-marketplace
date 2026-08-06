// Services — public marketplace: browse active listings with search, category,
// price, rating, distance and availability filters, plus curated discovery
// rows (trending, recommended, nearby) and sorting.

import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Flame,
  MapPin,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useLocation as useAppLocation } from '../../context/LocationContext'
import SearchBar from '../../components/SearchBar'
import CategoryFilter from '../../components/CategoryFilter'
import CategoryCard from '../../components/CategoryCard'
import ServiceGrid from '../../components/ServiceGrid'
import ServiceCard from '../../components/ServiceCard'
import { getAllServices } from '../../services/serviceService'
import { distanceKm, loadProviderLocations, providerServes } from '../../services/locationService'
import { getRecommendationProfile, rankServices } from '../../services/recommendationService'
import { SERVICE_CATEGORIES, SERVICE_RADIUS_OPTIONS } from '../../constants'
import {
  AVAILABILITY_OPTIONS,
  DISTANCE_OPTIONS,
  RATING_OPTIONS,
  SORT_OPTIONS,
  matchesAvailability,
  recommendedScore,
  serviceDistance,
  trendingScore,
} from '../../utils/discovery'

const normalize = (value = '') => value.trim().toLowerCase()

const mostCommonCategories = (services, count = 3) => {
  const counts = {}
  services.forEach((s) => {
    counts[s.category] = (counts[s.category] ?? 0) + 1
  })
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, count)
    .map(([category]) => category)
}

const DiscoveryRow = ({ icon: Icon, title, subtitle, services, showDistance = false, onViewAll }) => {
  if (services.length === 0) return null

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300">
            <Icon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">{title}</h2>
            {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
          </div>
        </div>
        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300"
          >
            View all <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="flex gap-4 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {services.map((service, index) => (
          <div key={service.id} className="w-64 shrink-0 sm:w-72">
            <ServiceCard
              service={service}
              index={index}
              distance={showDistance ? service.distance : undefined}
            />
          </div>
        ))}
      </div>
    </section>
  )
}

const Services = () => {
  const { profile } = useAuth()
  const savedIds = useMemo(() => profile?.savedServices ?? [], [profile?.savedServices])
  const savedKey = savedIds.join(',')
  const resultsRef = useRef(null)
  const { location: customerLocation } = useAppLocation()

  const [services, setServices] = useState([])
  const [providers, setProviders] = useState(new Map())
  const [loading, setLoading] = useState(true)
  const [recommendationProfile, setRecommendationProfile] = useState({
    categories: [],
    serviceIds: [],
  })

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [location, setLocation] = useState('All')
  const [priceMin, setPriceMin] = useState('')
  const [priceMax, setPriceMax] = useState('')
  const [minRating, setMinRating] = useState(0)
  const [maxDistance, setMaxDistance] = useState(0)
  const [radius, setRadius] = useState('any')
  const [availability, setAvailability] = useState('any')
  const [sort, setSort] = useState('recommended')

  useEffect(() => {
    let mounted = true
    getAllServices()
      .then(async (data) => {
        if (!mounted) return
        setServices(data)
        setProviders(await loadProviderLocations(data))
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [])

  // Build a personalised category profile from booking history, saved services
  // and recently-viewed listings so "Recommended for you" is genuinely tailored.
  useEffect(() => {
    let mounted = true
    getRecommendationProfile(profile?.role === 'customer' ? profile.id : null, savedIds)
      .then((profileData) => {
        if (mounted) setRecommendationProfile(profileData)
      })
      .catch(() => {})
    return () => {
      mounted = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedKey, profile?.id, profile?.role])

  const enriched = useMemo(
    () =>
      services.map((s) => {
        const provider = providers.get(s.providerId)
        const providerLoc = provider?.location
        return {
          ...s,
          distance: serviceDistance(s),
          provider,
          providerDistance:
            providerLoc?.lat != null && providerLoc?.lng != null && customerLocation?.lat != null
              ? distanceKm(customerLocation, providerLoc)
              : null,
        }
      }),
    [services, providers, customerLocation]
  )

  const recCats = useMemo(
    () =>
      recommendationProfile.categories.length > 0
        ? recommendationProfile.categories
        : mostCommonCategories(enriched),
    [recommendationProfile, enriched]
  )

  const trending = useMemo(
    () => [...enriched].sort((a, b) => trendingScore(b) - trendingScore(a)).slice(0, 3),
    [enriched]
  )

  const recommended = useMemo(() => {
    const ranked = rankServices(enriched, recommendationProfile)
    return ranked.length > 0 ? ranked.slice(0, 3) : []
  }, [enriched, recommendationProfile])

  const nearby = useMemo(
    () =>
      [...enriched]
        .sort(
          (a, b) =>
            (a.providerDistance ?? a.distance) - (b.providerDistance ?? b.distance)
        )
        .slice(0, 3),
    [enriched]
  )

  const locations = useMemo(
    () => [...new Set(services.map((s) => s.location).filter(Boolean))].sort(),
    [services]
  )

  const countsByCategory = useMemo(() => {
    const counts = {}
    services.forEach((s) => {
      counts[s.category] = (counts[s.category] ?? 0) + 1
    })
    return counts
  }, [services])

  const filtered = useMemo(() => {
    const term = normalize(search)
    const min = Number(priceMin) || 0
    const max = Number(priceMax) || 0
    const radiusKm = Number(radius) || 0
    const hasRadius = customerLocation?.lat != null && radiusKm > 0

    return enriched.filter((s) => {
      const price = Number(s.price) || 0
      const rating = Number(s.rating) || 0
      const matchesSearch =
        !term ||
        normalize(s.title).includes(term) ||
        normalize(s.description).includes(term) ||
        normalize(s.providerName).includes(term)
      const matchesCategory = category === 'All' || s.category === category
      const matchesLocation = location === 'All' || s.location === location
      const matchesPrice = (!priceMin || price >= min) && (!priceMax || price <= max)
      const matchesRating = !minRating || rating >= minRating
      const matchesDistance = !maxDistance || s.distance <= maxDistance
      const matchesAvail = matchesAvailability(s, availability)
      const matchesRadius =
        !hasRadius ||
        (customerLocation?.lat != null &&
          s.provider?.location?.lat != null &&
          providerServes(customerLocation, s.provider))
      return (
        matchesSearch &&
        matchesCategory &&
        matchesLocation &&
        matchesPrice &&
        matchesRating &&
        matchesDistance &&
        matchesAvail &&
        matchesRadius
      )
    })
  }, [enriched, search, category, location, priceMin, priceMax, minRating, maxDistance, radius, availability, customerLocation])

  const sorted = useMemo(() => {
    const list = [...filtered]
    switch (sort) {
      case 'price-asc':
        return list.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0))
      case 'price-desc':
        return list.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0))
      case 'rating':
        return list.sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0))
      case 'distance':
        return list.sort((a, b) => a.distance - b.distance)
      case 'newest':
        return list.sort((a, b) => {
          const an = a.createdAt?.toMillis ? a.createdAt.toMillis() : Number(a.createdAt) || 0
          const bn = b.createdAt?.toMillis ? b.createdAt.toMillis() : Number(b.createdAt) || 0
          return bn - an
        })
      default:
        return list.sort((a, b) => recommendedScore(b, recCats) - recommendedScore(a, recCats))
    }
  }, [filtered, sort, recCats])

  const activeFilterCount = [
    search,
    category !== 'All',
    location !== 'All',
    priceMin,
    priceMax,
    minRating,
    maxDistance,
    radius !== 'any',
    availability !== 'any',
  ].filter(Boolean).length

  const clearFilters = () => {
    setSearch('')
    setCategory('All')
    setLocation('All')
    setPriceMin('')
    setPriceMax('')
    setMinRating(0)
    setMaxDistance(0)
    setRadius('any')
    setAvailability('any')
  }

  const scrollToResults = (nextSort) => {
    if (nextSort) setSort(nextSort)
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-center"
      >
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">
          Find a service near you
        </h1>
        <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500 dark:text-slate-400">
          Browse trusted professionals and book the help you need in minutes.
        </p>
      </motion.div>

      <div>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-400">
          Browse by category
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {SERVICE_CATEGORIES.map((cat, index) => (
            <CategoryCard
              key={cat}
              category={cat}
              count={countsByCategory[cat] ?? 0}
              active={category === cat}
              onClick={() => setCategory(category === cat ? 'All' : cat)}
              index={index}
            />
          ))}
        </div>
      </div>

      {!loading && (
        <>
          <DiscoveryRow
            icon={Flame}
            title="Trending now"
            subtitle="Most in-demand services this week."
            services={trending}
            onViewAll={() => scrollToResults('rating')}
          />
          <DiscoveryRow
            icon={Sparkles}
            title="Recommended for you"
            subtitle={
              recommendationProfile.categories.length
                ? 'Picked from your bookings, saved services and recently viewed.'
                : 'Top-rated picks to get you started.'
            }
            services={recommended}
            onViewAll={() => scrollToResults('recommended')}
          />
          <DiscoveryRow
            icon={MapPin}
            title="Nearby services"
            subtitle="Closest to your area, sorted by distance."
            services={nearby}
            showDistance
            onViewAll={() => scrollToResults('distance')}
          />
        </>
      )}

      {/* Search + filters */}
      <div ref={resultsRef} className="scroll-mt-24 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by title, description or provider…"
            className="flex-1"
          />
          <div className="relative lg:w-56">
            <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="input-field w-full appearance-none pl-10 pr-9"
            >
              <option value="All">All locations</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
            <SlidersHorizontal className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-slate-400" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Refine results</p>
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
            </div>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Clear all filters
              </button>
            )}
          </div>

          <CategoryFilter categories={SERVICE_CATEGORIES} selected={category} onChange={setCategory} />

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Min price
              </label>
              <input
                type="number"
                min="0"
                placeholder="$0"
                value={priceMin}
                onChange={(e) => setPriceMin(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Max price
              </label>
              <input
                type="number"
                min="0"
                placeholder="Any"
                value={priceMax}
                onChange={(e) => setPriceMax(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Rating
              </label>
              <select
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="input-field"
              >
                {RATING_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Distance
              </label>
              <select
                value={maxDistance}
                onChange={(e) => setMaxDistance(Number(e.target.value))}
                className="input-field"
              >
                {DISTANCE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            {customerLocation?.lat != null && (
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  My service radius
                </label>
                <select
                  value={radius}
                  onChange={(e) => setRadius(e.target.value)}
                  className="input-field"
                >
                  <option value="any">Any radius</option>
                  {SERVICE_RADIUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      Within {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Availability
              </label>
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className="input-field"
              >
                {AVAILABILITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Sort by
              </label>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="input-field"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div>
        <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
          {loading ? 'Loading services…' : `${sorted.length} service${sorted.length === 1 ? '' : 's'} available`}
        </p>
        <ServiceGrid services={sorted} loading={loading} skeletonCount={6} />
      </div>
    </div>
  )
}

export default Services
