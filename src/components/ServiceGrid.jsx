// ServiceGrid — responsive grid that renders skeletons while loading, service
// cards by default, or an empty state when there's nothing to show.

import ServiceCard from './ServiceCard'
import LoadingCard from './LoadingCard'
import EmptyState from './EmptyState'

const ServiceGrid = ({
  services = [],
  loading = false,
  skeletonCount = 6,
  renderItem,
  emptyState,
}) => {
  if (loading) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: skeletonCount }, (_, i) => (
          <LoadingCard key={i} />
        ))}
      </div>
    )
  }

  if (services.length === 0) {
    return emptyState ?? <EmptyState title="No services found" description="Try a different search or filter." />
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {services.map((service, index) =>
        renderItem ? renderItem(service, index) : <ServiceCard key={service.id} service={service} index={index} />
      )}
    </div>
  )
}

export default ServiceGrid
