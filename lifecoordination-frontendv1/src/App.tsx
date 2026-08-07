import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/components/ThemeProvider";
import { HeaderVisibilityProvider } from "@/components/layout/HeaderVisibilityContext";
import ScrollToTop from "@/components/ScrollToTop";
import PlatformGuestPledgePrompt from "@/components/PlatformGuestPledgePrompt";
import Index from "./pages/Index";
import { Navigate } from "react-router-dom";
import Auth from "./pages/Auth";
import ResetPassword from "./pages/ResetPassword";
import ExtendedRegistration from "./pages/ExtendedRegistration";
import Onboarding from "./pages/Onboarding";
import RegisterPage2 from "./pages/RegisterPage2";
import Dashboard from "./pages/Dashboard";
import Balance from "./pages/Balance";
import Bible from "./pages/Bible";
import Community from "./pages/Community";
import AIAssistant from "./pages/AIAssistant";
import Instructors from "./pages/Instructors";
import { AdminRoute } from "./components/admin/AdminRoute";
import { JourneyGuard } from "./components/auth/JourneyGuard";

import Platforms from "./pages/Platforms";
import Shop from "./pages/Shop";
import TopDealShop from "./pages/TopDealShop";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import RENetwork from "./pages/RENetwork";
import Referrals from "./pages/Referrals";
import PSPProfile from "./pages/PSPProfile";
import CreatePSPProfile from "./pages/CreatePSPProfile";
import ServiceDetail from "./pages/ServiceDetail";
import SeedData from "./pages/SeedData";
import WorkLifeCoordinator from "./pages/WorkLifeCoordinator";
import SystemV1 from "./pages/SystemV1";
import SystemRedirect from "./pages/system/SystemRedirect";
import V1SystemRoute from "./pages/system/V1SystemRoute";
import V1Welcome from "./pages/system/V1Welcome";
import PledgerPage from "./pages/system/PledgerPage";
import V2SystemTeaser from "./pages/system/V2SystemTeaser";
import SystemFeatureDetail from "./pages/system/SystemFeatureDetail";
import V1AZTestimony from "./pages/system/V1AZTestimony";
import V1SubmitTestimony from "./pages/system/V1SubmitTestimony";
import V1TestimonyReader from "./pages/system/V1TestimonyReader";
import V1Index from "./pages/system/V1Index";
import V1Contact from "./pages/system/V1Contact";
import DemographicsPage from "./pages/DemographicsPage";
import VideoChat from "./pages/VideoChat";
import RandomChat from "./pages/RandomChat";
import InterestsSetup from "./pages/InterestsSetup";
import Drive from "./pages/Drive";
import Document from "./pages/Document";
import Spreadsheet from "./pages/Spreadsheet";
import Presentation from "./pages/Presentation";
import Communications from "./pages/Communications";
import Messenger from "./pages/Messenger";
import GatherLocal from "./pages/GatherLocal";
import Outdoors from "./pages/Outdoors";
import ComingSoon from "./pages/ComingSoon";
import UnderConstruction from "./pages/UnderConstruction";
import Events from "./pages/Events";
import CreateEvent from "./pages/CreateEvent";
import SoulConnect from "./pages/SoulConnect";
import SoulConnectDiscover from "./pages/SoulConnectDiscover";
import SoulConnectCompass from "./pages/SoulConnectCompass";
import News from "./pages/News";
import NewsSubmit from "./pages/NewsSubmit";
import Voting from "./pages/Voting";
import LifeCoordinationHub from "./pages/LifeCoordinationHub";
import LifeCoordChat from "./pages/LifeCoordChat";
import LifeCoordSettings from "./pages/LifeCoordSettings";
import LifeCoordInfo from "./pages/LifeCoordInfo";
import LCDocs from "./pages/LCDocs";
import CalendarSync from "./pages/CalendarSync";
import NoteSync from "./pages/NoteSync";
import ESign from "./pages/ESign";
import Email from "./pages/Email";
import Maps from "./pages/Maps";
import Translate from "./pages/Translate";
import ConferenceCalling from "./pages/ConferenceCalling";
import VideoRooms from "./pages/VideoRooms";
import VideoRoomView from "./pages/VideoRoomView";
import VideoConferencing from "./pages/VideoConferencing";
import RemoteAccess from "./pages/RemoteAccess";
import Gadgets from "./pages/Gadgets";
import SatelliteCloud from "./pages/SatelliteCloud";
import AIEvolution from "./pages/AIEvolution";
import Robotics from "./pages/Robotics";
import Prosthetics from "./pages/Prosthetics";
import AIResearch from "./pages/AIResearch";
import Automation from "./pages/Automation";
import Tithings from "./pages/Tithings";
import Crowdfunding from "./pages/Crowdfunding";
import FinTech from "./pages/FinTech";
import PaymentGateway from "./pages/PaymentGateway";
import CreditUnion from "./pages/CreditUnion";
import Financing from "./pages/Financing";
import Membership from "./pages/Membership";
import Banking from "./pages/Banking";
import GodlyCurrency from "./pages/GodlyCurrency";
import Treasury from "./pages/Treasury";
import FoundersMessage from "./pages/FoundersMessage";
import BoardOfDirectors from "./pages/BoardOfDirectors";
import ListenInDashboard from "./pages/ListenInDashboard";
import AboutUs from "./pages/AboutUs";
import AboutQa from "./pages/AboutQa";
import AppStore from "./pages/AppStore";
import NotFound from "./pages/NotFound";
import Donations from "./pages/Donations";
import CreateDonationCampaign from "./pages/CreateDonationCampaign";
import DonationCampaignDetail from "./pages/DonationCampaignDetail";
import Work from "./pages/Work";
import WorkServices from "./pages/WorkServices";
import LifeLeverage from "./pages/LifeLeverage";
import WorkFreelance from "./pages/WorkFreelance";
import KidsTeens from "./pages/KidsTeens";
import ElderlyWork from "./pages/ElderlyWork";
import MarginalizedWork from "./pages/MarginalizedWork";
import Videos from "./pages/Videos";
import Office from "./pages/Office";
import VideoUpload from "./pages/VideoUpload";
import VideoWatch from "./pages/VideoWatch";
import CreateVideoChannel from "./pages/CreateVideoChannel";
import Search from "./pages/Search";
import Social from "./pages/Social";
import SocialProfile from "./pages/SocialProfile";
import Sphere from "./pages/Sphere";
import MyProfile from "./pages/MyProfile";
import Home from "./pages/Home";
import Groups from "./pages/Groups";
import GroupDetail from "./pages/GroupDetail";
import Forums from "./pages/Forums";
import ForumDetail from "./pages/ForumDetail";
import Pledge from "./pages/Pledge";
import Polls from "./pages/Polls";
import Articles from "./pages/Articles";
import ArticleEditor from "./pages/ArticleEditor";
import ArticleView from "./pages/ArticleView";
import Achievements from "./pages/Achievements";
import Messages from "./pages/Messages";
import Notifications from "./pages/Notifications";
import Marketplace from "./pages/Marketplace";
import JourneyWizard from "./pages/JourneyWizard";
import Journal from "./pages/Journal";
import Storytelling from "./pages/Storytelling";
import Goals from "./pages/Goals";
import JetSi from "./pages/JetSi";
import CoordinatorDashboard from "./pages/CoordinatorDashboard";
import PersonalizedSettings from "./pages/PersonalizedSettings";
import Learn from "./pages/Learn";
import StepDevotionals from "./pages/StepDevotionals";
import DevotionalDetail from "./pages/DevotionalDetail";
import DonationImpact from "./pages/DonationImpact";
import Donation from "./pages/Donation";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminDocumentReview from "./pages/admin/AdminDocumentReview";
import UserList from "./pages/admin/UserList";
import Settings from "./pages/admin/Settings";
import AISettings from "./pages/admin/AISettings";
import Content from "./pages/admin/Content";
import Professionals from "./pages/admin/Professionals";
import Campaigns from "./pages/admin/Campaigns";
import Analytics from "./pages/admin/Analytics";
import Security from "./pages/admin/Security";
import KnowledgeBase from "./pages/admin/KnowledgeBase";
import AdminTooltips from "./pages/admin/AdminTooltips";
import AdminFaq from "./pages/admin/AdminFaq";
import ContextManagerPage from "./pages/ContextManagerPage";
import MemoryManager from "./pages/orchestration/MemoryManager";
import ContentBankPage from "./pages/orchestration/ContentBankPage";
import DemographicEngine from "./pages/orchestration/DemographicEngine";
import { EdgePanel } from "./components/layout/EdgePanel";
import { SideMenu } from "./components/side-menu";
import { FloatingNotesProvider } from "./components/notes/FloatingNoteContext";
import { FloatingNotesOverlay } from "./components/notes/FloatingNotesOverlay";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="light" storageKey="jesus-network-theme">
      <TooltipProvider>
        <HeaderVisibilityProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <ScrollToTop />
            <PlatformGuestPledgePrompt />
            <FloatingNotesProvider>
              <FloatingNotesOverlay />
              {/* <EdgePanel /> */}
              {/* <SideMenu /> */}
              <JourneyGuard>
                <Routes>
                  {/* Landing for both registered & non-registered users */}
                  <Route path="/" element={<V1Welcome />} />
                  <Route path="/index-legacy" element={<Index />} />
                  <Route path="/landing" element={<Navigate to="/" replace />} />
                  <Route path="/welcome" element={<Navigate to="/" replace />} />
                  <Route path="/auth" element={<Auth />} />
                  <Route path="/reset-password" element={<ResetPassword />} />
                  <Route path="/auth/reset-password" element={<Navigate to="/reset-password" replace />} />
                  <Route
                    path="/auth/register-extended"
                    element={<ExtendedRegistration />}
                  />
                  <Route path="/register" element={<Navigate to="/auth/register-extended" replace />} />
                  <Route path="/register/page-1" element={<Navigate to="/auth/register-extended" replace />} />
                  <Route path="/register/page-2" element={<RegisterPage2 />} />
                  <Route path="/register/page-3" element={<Navigate to="/register/page-2" replace />} />
                  <Route path="/register/*" element={<Navigate to="/auth/register-extended" replace />} />
                  <Route path="/signup" element={<Navigate to="/auth/register-extended" replace />} />
                  <Route path="/sign-up" element={<Navigate to="/auth/register-extended" replace />} />
                  <Route path="/auth/register" element={<Navigate to="/auth/register-extended" replace />} />
                  <Route path="/auth/signup" element={<Navigate to="/auth/register-extended" replace />} />
                  {/* WLB category routes redirect to their appropriate platform pages */}
                  <Route path="/spirit" element={<Navigate to="/bible" replace />} />
                  <Route path="/soul" element={<Navigate to="/soulmate" replace />} />
                  <Route path="/soulconnect" element={<Navigate to="/soulmate" replace />} />
                  <Route path="/soulconnect-discover" element={<Navigate to="/soulmate-discover" replace />} />
                  <Route path="/soulconnect-compass" element={<Navigate to="/soulmate-compass" replace />} />
                  <Route path="/body" element={<Navigate to="/balance" replace />} />
                  <Route path="/work" element={<Navigate to="/career" replace />} />
                  <Route path="/finance" element={<Navigate to="/fintech" replace />} />
                  <Route path="/family" element={<Navigate to="/community" replace />} />
                  <Route path="/relative" element={<Navigate to="/sphere" replace />} />
                  <Route path="/relatives" element={<Navigate to="/sphere" replace />} />
                  <Route path="/acquaintances" element={<Navigate to="/sphere" replace />} />
                  <Route path="/advocate" element={<Navigate to="/voting" replace />} />
                  <Route path="/environment" element={<Navigate to="/outdoors" replace />} />
                  {/* Directory canonical URL (replaces /referrals) */}
                  <Route path="/directory" element={<Referrals />} />
                  <Route path="/referrals" element={<Navigate to="/directory" replace />} />
                  <Route path="/onboarding" element={<Onboarding />} />
                  <Route path="/home" element={<Home />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/app-home" element={<MemoryManager />} />
                  <Route
                    path="/app-home/content-bank"
                    element={<ContentBankPage />}
                  />
                  <Route
                    path="/app-home/demographic-engine"
                    element={<DemographicEngine />}
                  />
                  <Route path="/balance" element={<Balance />} />
                  <Route path="/bible" element={<Bible />} />
                  <Route path="/bible-platform" element={<Bible />} />
                  <Route path="/community" element={<Community />} />
                  <Route path="/sphere" element={<Sphere />} />
                  <Route path="/my-profile" element={<MyProfile />} />
                  <Route
                    path="/ai-assistant"
                    element={
                      <AdminRoute>
                        <AIAssistant />
                      </AdminRoute>
                    }
                  />
                  <Route path="/instructors" element={<Instructors />} />
                  <Route path="/instructor-guidance" element={<Instructors />} />

                  <Route path="/platforms" element={<Platforms />} />
                  <Route path="/shop" element={<TopDealShop />} />
                  <Route path="/app-store" element={<AppStore />} />
                  <Route path="/shop-old" element={<Shop />} />
                  <Route path="/product/:id" element={<ProductDetail />} />
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/re-network" element={<RENetwork />} />
                  {/* /referrals handled above — redirects to /directory */}
                  <Route path="/psp/:id" element={<PSPProfile />} />
                  <Route path="/service/:id" element={<ServiceDetail />} />
                  <Route
                    path="/create-psp-profile"
                    element={<CreatePSPProfile />}
                  />
                  <Route path="/seed-data" element={<SeedData />} />
                  {/* New canonical V1 System URLs */}
                  <Route path="/v1system" element={<SystemRedirect />} />
                  <Route path="/Past/Story-tell" element={<Navigate to="/v1system?step=past" replace />} />
                  <Route path="/past/story-tell" element={<Navigate to="/v1system?step=past" replace />} />
                  <Route path="/past" element={<Navigate to="/v1system?step=past" replace />} />
                  <Route path="/story-tell" element={<Navigate to="/v1system?step=past" replace />} />
                  <Route path="/present" element={<Navigate to="/v1system?step=current" replace />} />
                  <Route path="/future" element={<Navigate to="/v1system?step=future" replace />} />
                  <Route path="/coordinator" element={<Navigate to="/v1system?step=coordinator" replace />} />
                  <Route path="/encounter" element={<Navigate to="/v1system?step=connect" replace />} />
                  <Route path="/v1system/welcome" element={<Navigate to="/" replace />} />
                  <Route path="/v1welcome" element={<Navigate to="/" replace />} />
                  <Route path="/pledger" element={<PledgerPage />} />
                  <Route path="/v1system/feature/:slug" element={<SystemFeatureDetail />} />
                  {/* Step-named URLs (cleaner than ?step=...) — render SystemV1 directly */}
                  <Route path="/v1system/past" element={<SystemV1 />} />
                  <Route path="/v1system/current" element={<SystemV1 />} />
                  <Route path="/v1system/future" element={<SystemV1 />} />
                  <Route path="/v1system/coordinator" element={<SystemV1 />} />
                  <Route path="/v1system/connect" element={<SystemV1 />} />
                  <Route path="/v1system/a-z-testimony" element={<V1AZTestimony />} />
                  <Route path="/v1system/a-z-testimony/:topic" element={<V1AZTestimony />} />
                  <Route path="/v1system/submit-testimony" element={<V1SubmitTestimony />} />
                  <Route path="/v1system/testimony/:id" element={<V1TestimonyReader />} />
                  <Route path="/v1system/index" element={<V1Index />} />
                  <Route path="/v1system/contact" element={<V1Contact />} />
                  <Route path="/v1system/:username" element={<V1SystemRoute />} />
                  {/* V2 sneak peek */}
                  <Route path="/v2system" element={<Navigate to="/v2system/welcome" replace />} />
                  <Route path="/v2system/welcome" element={<V2SystemTeaser />} />
                  {/* Legacy /system → shared V1 welcome landing */}
                  <Route path="/system" element={<Navigate to="/" replace />} />
                  <Route path="/system/v1" element={<Navigate to="/" replace />} />
                  <Route path="/system/v2" element={<Navigate to="/v2system/welcome" replace />} />
                  <Route path="/system/feature/:slug" element={<SystemFeatureDetail />} />
                  <Route
                    path="/system/Demographic"
                    element={<DemographicsPage />}
                  />
                  <Route path="/video-chat" element={<VideoChat />} />
                  <Route path="/random-chat" element={<RandomChat />} />
                  <Route path="/interests" element={<InterestsSetup />} />
                  <Route path="/drive" element={<Drive />} />
                  <Route path="/document/:id" element={<Document />} />
                  <Route path="/spreadsheet/:id" element={<Spreadsheet />} />
                  <Route path="/presentation/:id" element={<Presentation />} />
                  <Route path="/communications" element={<Communications />} />
                  <Route path="/messenger" element={<Messenger />} />
                  <Route path="/gather-local" element={<GatherLocal />} />
                  <Route path="/out-doors" element={<Outdoors />} />
                  <Route path="/outdoors" element={<Outdoors />} />
                  <Route path="/outreach" element={<ComingSoon />} />
                  <Route path="/commerce" element={<ComingSoon />} />
                  <Route
                    path="/under-construction"
                    element={<UnderConstruction />}
                  />
                  <Route path="/events" element={<Events />} />
                  <Route path="/events/create" element={<CreateEvent />} />
                  <Route path="/soulmate" element={<SoulConnect />} />
                  <Route
                    path="/soulmate-discover"
                    element={<SoulConnectDiscover />}
                  />
                  <Route
                    path="/soulmate-compass"
                    element={<SoulConnectCompass />}
                  />
                  <Route path="/news" element={<News />} />
                  <Route path="/news/submit" element={<NewsSubmit />} />
                  <Route path="/voting" element={<Voting />} />
                  <Route path="/civic" element={<Voting />} />
                  <Route path="/civic-core" element={<Voting />} />
                  <Route path="/vote" element={<Voting />} />
                  <Route path="/life-coord" element={<LifeCoordinationHub />} />
                  <Route path="/life-coord/chat" element={<LifeCoordChat />} />
                  <Route
                    path="/life-coord/settings"
                    element={<LifeCoordSettings />}
                  />
                  <Route path="/life-coord/info" element={<LifeCoordInfo />} />
                  <Route
                    path="/life-coord/listen-in"
                    element={<ListenInDashboard />}
                  />
                  <Route path="/office" element={<Office />} />
                  <Route path="/document" element={<LCDocs />} />
                  <Route path="/calendar-sync" element={<CalendarSync />} />
                  <Route path="/note-sync" element={<NoteSync />} />
                  <Route path="/e-sign" element={<ESign />} />
                  <Route path="/email" element={<Email />} />
                  <Route path="/maps" element={<Maps />} />
                  <Route path="/translate" element={<Translate />} />

                  {/* Communications */}
                  <Route
                    path="/conference-calling"
                    element={<ConferenceCalling />}
                  />
                  <Route path="/video-rooms" element={<VideoRooms />} />
                  <Route
                    path="/video-rooms/:roomId"
                    element={<VideoRoomView />}
                  />
                  <Route
                    path="/video-conferencing"
                    element={<VideoConferencing />}
                  />
                  <Route path="/remote-access" element={<RemoteAccess />} />
                  <Route path="/gadgets" element={<Gadgets />} />
                  <Route path="/satellite-cloud" element={<SatelliteCloud />} />

                  {/* AI Evolution */}
                  <Route path="/ai-evolution" element={<AIEvolution />} />
                  <Route path="/robotics" element={<Robotics />} />
                  <Route path="/prosthetics" element={<Prosthetics />} />
                  <Route path="/ai-research" element={<AIResearch />} />
                  <Route path="/automation" element={<Automation />} />

                  {/* Treasury */}
                  <Route path="/treasury" element={<Treasury />} />
                  <Route path="/tithings" element={<Tithings />} />
                  <Route path="/crowdfunding" element={<Crowdfunding />} />
                  <Route path="/fintech" element={<FinTech />} />
                  <Route path="/payment-gateway" element={<PaymentGateway />} />
                  <Route path="/credit-union" element={<CreditUnion />} />
                  <Route path="/financing" element={<Financing />} />
                  <Route path="/membership" element={<Membership />} />
                  <Route path="/banking" element={<Banking />} />
                  <Route path="/godly-currency" element={<GodlyCurrency />} />

                  <Route path="/donations" element={<Donations />} />
                  <Route
                    path="/donations/create"
                    element={<CreateDonationCampaign />}
                  />
                  <Route
                    path="/donations/:id"
                    element={<DonationCampaignDetail />}
                  />
                  <Route path="/donation-impact" element={<DonationImpact />} />
                  <Route path="/donation" element={<Donation />} />
                  <Route path="/career" element={<Work />} />
                  <Route path="/work/services" element={<LifeLeverage />} />
                  <Route
                    path="/work/services/browse"
                    element={<WorkServices />}
                  />
                  <Route path="/life-leverage" element={<LifeLeverage />} />
                  <Route path="/remotefreelance" element={<WorkFreelance />} />
                  <Route path="/kids-teens" element={<KidsTeens />} />
                  <Route path="/elderly" element={<ElderlyWork />} />
                  <Route path="/marginalized" element={<MarginalizedWork />} />
                  <Route path="/video" element={<Videos />} />
                  <Route path="/videos" element={<Videos />} />
                  <Route path="/videos/upload" element={<VideoUpload />} />
                  <Route path="/videos/watch/:id" element={<VideoWatch />} />
                  <Route
                    path="/videos/create-channel"
                    element={<CreateVideoChannel />}
                  />
                  <Route path="/search" element={<Search />} />
                  <Route path="/social" element={<Social />} />
                  <Route
                    path="/social/profile/:userId"
                    element={<SocialProfile />}
                  />
                  <Route path="/groups" element={<Groups />} />
                  <Route path="/groups/:groupId" element={<GroupDetail />} />
                  <Route path="/forums" element={<Forums />} />
                  <Route path="/forums/:forumId" element={<ForumDetail />} />
                  <Route path="/polls" element={<Polls />} />
                  <Route path="/articles" element={<Articles />} />
                  <Route path="/articles/new" element={<ArticleEditor />} />
                  <Route path="/articles/:slug" element={<ArticleView />} />
                  <Route
                    path="/articles/:slug/edit"
                    element={<ArticleEditor />}
                  />
                  <Route path="/marketplace" element={<Marketplace />} />
                  <Route path="/achievements" element={<Achievements />} />
                  <Route path="/messages" element={<Messages />} />
                  <Route path="/notifications" element={<Notifications />} />
                  {/* <Route path="/journey" element={<JourneyWizard />} /> */}
                  <Route path="/learn" element={<Learn />} />
                  <Route path="/journal" element={<Journal />} />
                  <Route path="/storytelling" element={<Storytelling />} />
                  <Route path="/goals" element={<Goals />} />
                  <Route path="/jetsi" element={<JetSi />} />
                  <Route path="/coordinator-dashboard" element={<CoordinatorDashboard />} />
                  <Route path="/personalized-settings" element={<PersonalizedSettings />} />
                  <Route path="/step-devotionals" element={<StepDevotionals />} />
                  <Route
                    path="/step-devotionals/:id"
                    element={<DevotionalDetail />}
                  />
                  <Route path="/founders-message" element={<FoundersMessage />} />
                  <Route path="/founders" element={<FoundersMessage />} />
                  <Route
                    path="/board-of-directors"
                    element={<BoardOfDirectors />}
                  />
                  <Route path="/about-us" element={<AboutUs />} />
                  <Route path="/about-us/qa" element={<AboutQa />} />
                  <Route path="/faq" element={<AboutQa />} />
                  <Route path="/about" element={<AboutUs />} />
                  <Route path="/pledge" element={<Pledge />} />

                  {/* Admin Routes */}
                  <Route path="/admin" element={<AdminDocumentReview />} />
                  <Route path="/admin/dashboard" element={<AdminDashboard />} />
                  <Route path="/admin/users" element={<UserList />} />
                  <Route path="/admin/content" element={<Content />} />
                  <Route
                    path="/admin/professionals"
                    element={<Professionals />}
                  />
                  <Route path="/admin/campaigns" element={<Campaigns />} />
                  <Route path="/admin/settings" element={<Settings />} />
                  <Route path="/admin/settings/ai" element={<AISettings />} />
                  <Route path="/admin/analytics" element={<Analytics />} />
                  <Route path="/admin/security" element={<Security />} />
                  <Route
                    path="/admin/knowledge-base"
                    element={<KnowledgeBase />}
                  />
                  <Route path="/admin/tooltips" element={<AdminTooltips />} />
                  <Route path="/admin/faq" element={<AdminFaq />} />
                  <Route
                    path="/admin/context-manager"
                    element={<ContextManagerPage />}
                  />
                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </JourneyGuard>
            </FloatingNotesProvider>
          </BrowserRouter>
        </HeaderVisibilityProvider>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
