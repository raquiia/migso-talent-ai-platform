
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SessionProvider } from "@/hooks/useSession";
import { AuthProvider } from "@/hooks/useAuth";
import Index from "./pages/Index";
import PersonalInfo from "./pages/PersonalInfo";
import ProfileAndSectors from "./pages/ProfileAndSectors";
import PMOSkills from "./pages/PMOSkills";
import PMOExperience from "./pages/PMOExperience";
import PMOCasePractique from "./pages/PMOCasePractique";
import MissionProjection from "./pages/MissionProjection";
import PositiveConclusion from "./pages/PositiveConclusion";
import NegativeConclusion from "./pages/NegativeConclusion";
import AdminDashboard from "./pages/AdminDashboard";
import ApplicationSummary from "./pages/ApplicationSummary";
import Documentation from "./pages/Documentation";
import BusinessPresentation from "./pages/BusinessPresentation";
import Auth from "./pages/Auth";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import AccessDenied from "./pages/AccessDenied";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <SessionProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/personal-info" element={<PersonalInfo />} />
              <Route path="/profile-and-sectors" element={<ProfileAndSectors />} />
              <Route path="/pmo-skills" element={<PMOSkills />} />
              <Route path="/pmo-experience" element={<PMOExperience />} />
              <Route path="/pmo-case-study" element={<PMOCasePractique />} />
              <Route path="/mission-projection" element={<MissionProjection />} />
              <Route path="/positive-conclusion" element={<PositiveConclusion />} />
              <Route path="/negative-conclusion" element={<NegativeConclusion />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/application-summary/:candidateId" element={<ApplicationSummary />} />
              <Route path="/documentation" element={<Documentation />} />
              <Route path="/business-presentation" element={<BusinessPresentation />} />
              <Route path="/access-denied" element={<AccessDenied />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </SessionProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
