import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout.jsx';
import ShellLayout from '../layouts/ShellLayout.jsx';
import AppLayout from '../layouts/AppLayout.jsx';
import AdminLayout from '../layouts/AdminLayout.jsx';
import RequireAuth from './RequireAuth.jsx';
import { PATHS } from './paths.js';

import LandingPage from '../pages/Landing/LandingPage.jsx';
import LoginPage from '../pages/Auth/LoginPage.jsx';
import ForgotPasswordPage from '../pages/Auth/ForgotPasswordPage.jsx';
import RegisterPage from '../pages/Auth/RegisterPage.jsx';
import FindServicesPage from '../pages/Customer/FindServicesPage.jsx';
import ProviderPublicPage from '../pages/Customer/ProviderPublicPage.jsx';
import AiAssistantPage from '../pages/Customer/AiAssistantPage.jsx';
import RequestFormPage from '../pages/Customer/RequestFormPage.jsx';
import CustomerDashboardPage from '../pages/Customer/CustomerDashboardPage.jsx';
import MyRequestsPage from '../pages/Customer/MyRequestsPage.jsx';
import RatingPage from '../pages/Customer/RatingPage.jsx';
import CustomerProfilePage from '../pages/Customer/CustomerProfilePage.jsx';
import CustomerProfileEditPage from '../pages/Customer/CustomerProfileEditPage.jsx';
import RequestDetailsPage from '../pages/Shared/RequestDetailsPage.jsx';
import MessagesPage from '../pages/Shared/MessagesPage.jsx';
import HistoryPage from '../pages/Shared/HistoryPage.jsx';
import NotificationsPage from '../pages/Shared/NotificationsPage.jsx';
import ProviderDashboardPage from '../pages/Provider/ProviderDashboardPage.jsx';
import IncomingRequestsPage from '../pages/Provider/IncomingRequestsPage.jsx';
import ProviderProfileEditorPage from '../pages/Provider/ProviderProfileEditorPage.jsx';
import ProviderProfilePreviewPage from '../pages/Provider/ProviderProfilePreviewPage.jsx';
import VerificationStatusPage from '../pages/Provider/VerificationStatusPage.jsx';
import AdminLoginPage from '../pages/Admin/AdminLoginPage.jsx';
import AdminDashboardPage from '../pages/Admin/AdminDashboardPage.jsx';
import AdminVerificationsPage from '../pages/Admin/AdminVerificationsPage.jsx';
import AdminVerificationReviewPage from '../pages/Admin/AdminVerificationReviewPage.jsx';
import AdminUsersPage from '../pages/Admin/AdminUsersPage.jsx';
import AdminRequestsPage from '../pages/Admin/AdminRequestsPage.jsx';
import AdminReportsPage from '../pages/Admin/AdminReportsPage.jsx';
import RewardsDashboardPage from '../pages/Rewards/RewardsDashboardPage.jsx';
import RewardDetailsPage from '../pages/Rewards/RewardDetailsPage.jsx';
import PointsHistoryPage from '../pages/Rewards/PointsHistoryPage.jsx';
import CouponsPage from '../pages/Rewards/CouponsPage.jsx';
import LevelsPage from '../pages/Rewards/LevelsPage.jsx';
import RoadsideFlowPage from '../pages/Roadside/RoadsideFlowPage.jsx';
import RoadsideTrackPage from '../pages/Roadside/RoadsideTrackPage.jsx';
import RoadsideRequestPage from '../pages/Roadside/RoadsideRequestPage.jsx';
import CommunityFeedPage from '../pages/Community/CommunityFeedPage.jsx';
import CommunitiesPage from '../pages/Community/CommunitiesPage.jsx';
import CommunityDetailsPage from '../pages/Community/CommunityDetailsPage.jsx';
import PostEditorPage from '../pages/Community/PostEditorPage.jsx';
import PostDetailsPage from '../pages/Community/PostDetailsPage.jsx';
import MemberProfilePage from '../pages/Community/MemberProfilePage.jsx';
import { AdminCategoriesPage, AdminCommunitiesPage, AdminModerationPage, AdminRewardsPage, AdminRoadsidePage } from '../pages/Admin/AdminExpansionPages.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Guest pages with the public header/footer */}
      <Route element={<PublicLayout />}>
        <Route path={PATHS.landing} element={<LandingPage />} />
      </Route>

      {/* Auth screens bring their own layout */}
      <Route path={PATHS.login} element={<LoginPage />} />
      <Route path={PATHS.forgotPassword} element={<ForgotPasswordPage />} />
      <Route path={PATHS.register} element={<RegisterPage />} />
      <Route path={PATHS.adminLogin} element={<AdminLoginPage />} />

      {/* Open to everyone: app header when signed in, public header for guests */}
      <Route element={<ShellLayout />}>
        <Route path={PATHS.findServices} element={<FindServicesPage />} />
        <Route path={PATHS.providerPublic} element={<ProviderPublicPage />} />
        <Route path={PATHS.aiAssistant} element={<AiAssistantPage />} />
      </Route>

      {/* Customer */}
      <Route element={<RequireAuth role="customer" />}>
        <Route element={<AppLayout />}>
          <Route path={PATHS.requestForm} element={<RequestFormPage />} />
          <Route path={PATHS.customerDashboard} element={<CustomerDashboardPage />} />
          <Route path={PATHS.myRequests} element={<MyRequestsPage />} />
          <Route path={PATHS.customerRequest} element={<RequestDetailsPage />} />
          <Route path={PATHS.rateRequest} element={<RatingPage />} />
          <Route path={PATHS.customerMessages} element={<MessagesPage />} />
          <Route path={PATHS.customerHistory} element={<HistoryPage />} />
          <Route path={PATHS.customerNotifications} element={<NotificationsPage />} />
          <Route path={PATHS.customerProfile} element={<CustomerProfilePage />} />
          <Route path={PATHS.customerProfileEdit} element={<CustomerProfileEditPage />} />
          <Route path={PATHS.rewards} element={<RewardsDashboardPage />} />
          <Route path={PATHS.rewardDetails} element={<RewardDetailsPage />} />
          <Route path={PATHS.pointsHistory} element={<PointsHistoryPage />} />
          <Route path={PATHS.coupons} element={<CouponsPage />} />
          <Route path={PATHS.levels} element={<LevelsPage />} />
          <Route path={PATHS.roadside} element={<RoadsideFlowPage />} />
          <Route path={PATHS.roadsideTrack} element={<RoadsideTrackPage />} />
          <Route path={PATHS.roadsideRequest} element={<RoadsideRequestPage />} />
          <Route path={PATHS.community} element={<CommunityFeedPage />} />
          <Route path={PATHS.communityDiscover} element={<CommunitiesPage />} />
          <Route path={PATHS.communityJoined} element={<CommunitiesPage joined />} />
          <Route path={PATHS.communityDetails} element={<CommunityDetailsPage />} />
          <Route path={PATHS.communityNew} element={<PostEditorPage />} />
          <Route path={PATHS.communityEditPost} element={<PostEditorPage />} />
          <Route path={PATHS.communityPost} element={<PostDetailsPage />} />
          <Route path={PATHS.communityMember} element={<MemberProfilePage />} />
        </Route>
      </Route>

      {/* Provider */}
      <Route element={<RequireAuth role="provider" />}>
        <Route element={<AppLayout />}>
          <Route path={PATHS.providerDashboard} element={<ProviderDashboardPage />} />
          <Route path={PATHS.incomingRequests} element={<IncomingRequestsPage />} />
          <Route path={PATHS.providerRequest} element={<RequestDetailsPage />} />
          <Route path={PATHS.providerMessages} element={<MessagesPage />} />
          <Route path={PATHS.providerHistory} element={<HistoryPage />} />
          <Route path={PATHS.providerNotifications} element={<NotificationsPage />} />
          <Route path={PATHS.providerProfileEditor} element={<ProviderProfileEditorPage />} />
          <Route path={PATHS.providerProfilePreview} element={<ProviderProfilePreviewPage />} />
          <Route path={PATHS.providerVerification} element={<VerificationStatusPage />} />
        </Route>
      </Route>

      {/* Admin */}
      <Route element={<RequireAuth role="admin" />}>
        <Route element={<AdminLayout />}>
          <Route path={PATHS.adminDashboard} element={<AdminDashboardPage />} />
          <Route path={PATHS.adminVerifications} element={<AdminVerificationsPage />} />
          <Route path={PATHS.adminVerificationReview} element={<AdminVerificationReviewPage />} />
          <Route path={PATHS.adminUsers} element={<AdminUsersPage />} />
          <Route path={PATHS.adminRequests} element={<AdminRequestsPage />} />
          <Route path={PATHS.adminReports} element={<AdminReportsPage />} />
          <Route path={PATHS.adminRewards} element={<AdminRewardsPage />} />
          <Route path={PATHS.adminCommunities} element={<AdminCommunitiesPage />} />
          <Route path={PATHS.adminModeration} element={<AdminModerationPage />} />
          <Route path={PATHS.adminCategories} element={<AdminCategoriesPage />} />
          <Route path={PATHS.adminRoadside} element={<AdminRoadsidePage />} />
        </Route>
      </Route>

      <Route path="/home" element={<Navigate to={PATHS.landing} replace />} />
      <Route element={<ShellLayout />}>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
