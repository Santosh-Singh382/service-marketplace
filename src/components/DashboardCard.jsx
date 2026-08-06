// DashboardCard — KPI tile for role dashboards.
// Thin wrapper over the generic StatsCard so customer/provider dashboards keep
// their existing import path while sharing one implementation with the admin panel.

import StatsCard from './admin/StatsCard'

const DashboardCard = (props) => <StatsCard {...props} />

export default DashboardCard
