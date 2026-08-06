// AppRouter — defines all routes for the app. Pages are code-split with
// React.lazy so each feature only loads when it's first visited.

import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'

import PublicLayout from '../layouts/PublicLayout'
import DashboardLayout from '../layouts/DashboardLayout'
import AdminLayout from '../layouts/AdminLayout'

import PageSkeleton from '../components/PageSkeleton'
import NotFound from '../components/common/NotFound'

import ProtectedRoute from './ProtectedRoute'
import RoleRoute from './RoleRoute'
import { ROLES } from '../constants'

// Page components are imported lazily and code-split per route.
const HomePage = lazy(() => import('../pages/public/HomePage'))
const ServicesPage = lazy(() => import('../pages/public/Services'))
const ServiceDetailsPage = lazy(() => import('../pages/public/ServiceDetails'))
const LoginPage = lazy(() => import('../pages/auth/LoginPage'))
const RegisterPage = lazy(() => import('../pages/auth/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('../pages/auth/ForgotPasswordPage'))

const CustomerDashboardPage = lazy(() => import('../pages/customer/CustomerDashboardPage'))
const CustomerProfilePage = lazy(() => import('../pages/customer/CustomerProfilePage'))
const EditProfilePage = lazy(() => import('../pages/customer/EditProfilePage'))
const FavoritesPage = lazy(() => import('../pages/customer/FavoritesPage'))
const BookServicePage = lazy(() => import('../pages/customer/BookService'))
const MyBookingsPage = lazy(() => import('../pages/customer/MyBookings'))
const CustomerBookingDetailsPage = lazy(() => import('../pages/customer/BookingDetails'))
const CustomerWalletPage = lazy(() => import('../pages/customer/CustomerWalletPage'))
const CustomerReviewsPage = lazy(() => import('../pages/customer/CustomerReviewsPage'))
const PaymentPage = lazy(() => import('../pages/customer/PaymentPage'))
const PaymentHistoryPage = lazy(() => import('../pages/customer/PaymentHistoryPage'))
const PaymentDetailsPage = lazy(() => import('../pages/customer/PaymentDetailsPage'))
const EmergencyBookingPage = lazy(() => import('../pages/customer/EmergencyBookingPage'))
const FavoritesProvidersPage = lazy(() => import('../pages/customer/FavoritesProvidersPage'))
const ReferralsPage = lazy(() => import('../pages/customer/ReferralsPage'))
const SavedLocationsPage = lazy(() => import('../pages/customer/SavedLocationsPage'))

const ProviderDashboardPage = lazy(() => import('../pages/provider/ProviderDashboardPage'))
const ProviderProfilePage = lazy(() => import('../pages/provider/ProviderProfilePage'))
const EditProviderProfilePage = lazy(() => import('../pages/provider/EditProviderProfilePage'))
const MyServicesPage = lazy(() => import('../pages/provider/MyServices'))
const AddServicePage = lazy(() => import('../pages/provider/AddService'))
const EditServicePage = lazy(() => import('../pages/provider/EditService'))
const ProviderServiceDetailsPage = lazy(() => import('../pages/provider/ServiceDetails'))
const BookingRequestsPage = lazy(() => import('../pages/provider/BookingRequests'))
const ProviderBookingDetailsPage = lazy(() => import('../pages/provider/BookingDetails'))
const CompletedBookingsPage = lazy(() => import('../pages/provider/CompletedBookings'))
const ProviderCalendarPage = lazy(() => import('../pages/provider/Calendar'))
const ProviderAnalyticsPage = lazy(() => import('../pages/provider/ProviderAnalyticsPage'))
const ProviderEarningsPage = lazy(() => import('../pages/provider/ProviderEarningsPage'))
const ProviderReviewsPage = lazy(() => import('../pages/provider/ProviderReviewsPage'))

const ChatPage = lazy(() => import('../pages/chat/ChatPage'))
const ComplaintPage = lazy(() => import('../pages/complaints/ComplaintPage'))
const BookingVerifyPage = lazy(() => import('../pages/BookingVerifyPage'))

const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage'))
const AdminUsersPage = lazy(() => import('../pages/admin/AdminUsersPage'))
const AdminProvidersPage = lazy(() => import('../pages/admin/AdminProvidersPage'))
const AdminProviderDetailPage = lazy(() => import('../pages/admin/AdminProviderDetailPage'))
const AdminCustomerDetailPage = lazy(() => import('../pages/admin/AdminCustomerDetailPage'))
const AdminCategoriesPage = lazy(() => import('../pages/admin/AdminCategoriesPage'))
const AdminServicesPage = lazy(() => import('../pages/admin/AdminServicesPage'))
const AdminBookingsPage = lazy(() => import('../pages/admin/AdminBookingsPage'))
const AdminReviewsPage = lazy(() => import('../pages/admin/AdminReviewsPage'))
const AdminSettingsPage = lazy(() => import('../pages/admin/AdminSettingsPage'))
const AdminPaymentsPage = lazy(() => import('../pages/admin/AdminPaymentsPage'))
const AdminCouponsPage = lazy(() => import('../pages/admin/AdminCouponsPage'))
const AdminComplaintsPage = lazy(() => import('../pages/admin/AdminComplaintsPage'))
const NotificationsPage = lazy(() => import('../pages/NotificationsPage'))

const pageFallback = (
  <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
    <PageSkeleton />
  </div>
)

// Warm the most-visited pages in the background so navigation after first
// load is instant. Uses idle time so it never competes with the initial paint.
const prefetchHotRoutes = () => {
  const run = () => {
    import('../pages/public/Services').catch(() => {})
    import('../pages/auth/LoginPage').catch(() => {})
  }
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(run, { timeout: 2500 })
  } else {
    setTimeout(run, 2000)
  }
}

const AppRouter = () => {
  useEffect(() => {
    prefetchHotRoutes()
  }, [])

  return (
    <BrowserRouter>
      <Suspense fallback={pageFallback}>
        <Routes>
          {/* Public site — wrapped in the marketing layout */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/services/:id" element={<ServiceDetailsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          </Route>

          {/* Protected dashboard — requires authentication */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              {/* Shared routes — available to every role */}
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/verify-booking" element={<BookingVerifyPage />} />

              {/* Customer-only routes */}
              <Route element={<RoleRoute allowedRoles={[ROLES.CUSTOMER]} />}>
                <Route path="/customer/dashboard" element={<CustomerDashboardPage />} />
                <Route path="/customer/profile" element={<CustomerProfilePage />} />
                <Route path="/customer/edit-profile" element={<EditProfilePage />} />
                <Route path="/customer/favorites" element={<FavoritesPage />} />
                <Route path="/customer/favorite-providers" element={<FavoritesProvidersPage />} />
                <Route path="/customer/book/:serviceId" element={<BookServicePage />} />
                <Route path="/customer/bookings" element={<MyBookingsPage />} />
                <Route path="/customer/bookings/:id" element={<CustomerBookingDetailsPage />} />
                <Route path="/customer/wallet" element={<CustomerWalletPage />} />
                <Route path="/customer/payments" element={<PaymentHistoryPage />} />
                <Route path="/customer/payments/:id" element={<PaymentDetailsPage />} />
                <Route path="/customer/pay/:bookingId" element={<PaymentPage />} />
                <Route path="/customer/reviews" element={<CustomerReviewsPage />} />
                <Route path="/customer/chat" element={<ChatPage />} />
                <Route path="/customer/complaints" element={<ComplaintPage />} />
                <Route path="/emergency" element={<EmergencyBookingPage />} />
                <Route path="/locations" element={<SavedLocationsPage />} />
                <Route path="/referrals" element={<ReferralsPage />} />
              </Route>

              {/* Provider-only routes */}
              <Route element={<RoleRoute allowedRoles={[ROLES.PROVIDER]} />}>
                <Route path="/provider/dashboard" element={<ProviderDashboardPage />} />
                <Route path="/provider/profile" element={<ProviderProfilePage />} />
                <Route path="/provider/edit-profile" element={<EditProviderProfilePage />} />
                <Route path="/provider/services" element={<MyServicesPage />} />
                <Route path="/provider/services/add" element={<AddServicePage />} />
                <Route path="/provider/services/edit/:id" element={<EditServicePage />} />
                <Route path="/provider/services/:id" element={<ProviderServiceDetailsPage />} />
                <Route path="/provider/bookings" element={<BookingRequestsPage />} />
                <Route path="/provider/bookings/completed" element={<CompletedBookingsPage />} />
                <Route path="/provider/bookings/:id" element={<ProviderBookingDetailsPage />} />
                <Route path="/provider/calendar" element={<ProviderCalendarPage />} />
                <Route path="/provider/analytics" element={<ProviderAnalyticsPage />} />
                <Route path="/provider/earnings" element={<ProviderEarningsPage />} />
                <Route path="/provider/reviews" element={<ProviderReviewsPage />} />
                <Route path="/provider/chat" element={<ChatPage />} />
                <Route path="/provider/complaints" element={<ComplaintPage />} />
              </Route>

            </Route>

            {/* Admin-only routes — use their own AdminLayout (single sidebar +
                single navbar). Kept as a SIBLING of DashboardLayout so admin
                pages are never wrapped by the shared dashboard layout too. */}
            <Route element={<RoleRoute allowedRoles={[ROLES.ADMIN]} />}>
              <Route element={<AdminLayout />}>
                <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                <Route path="/admin/users" element={<AdminUsersPage />} />
                <Route path="/admin/customers/:id" element={<AdminCustomerDetailPage />} />
                <Route path="/admin/providers" element={<AdminProvidersPage />} />
                <Route path="/admin/providers/:id" element={<AdminProviderDetailPage />} />
                <Route path="/admin/categories" element={<AdminCategoriesPage />} />
                <Route path="/admin/services" element={<AdminServicesPage />} />
                <Route path="/admin/bookings" element={<AdminBookingsPage />} />
                <Route path="/admin/reviews" element={<AdminReviewsPage />} />
                <Route path="/admin/payments" element={<AdminPaymentsPage />} />
                <Route path="/admin/coupons" element={<AdminCouponsPage />} />
                <Route path="/admin/complaints" element={<AdminComplaintsPage />} />
                <Route path="/admin/settings" element={<AdminSettingsPage />} />
              </Route>
            </Route>
          </Route>

          {/* Catch-all 404 */}
          <Route path="/404" element={<NotFound />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default AppRouter
