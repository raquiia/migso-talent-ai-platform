
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SessionProvider } from "@/hooks/useSession";
import Index from "./pages/Index";
import PersonalInfo from "./pages/PersonalInfo";
import QualificationsInfo from "./pages/QualificationsInfo";
import SectorsInfo from "./pages/SectorsInfo";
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
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <SessionProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/personal-info" element={<PersonalInfo />} />
            <Route path="/qualifications-info" element={<QualificationsInfo />} />
            <Route path="/sectors-info" element={<SectorsInfo />} />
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
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </SessionProvider>
  </QueryClientProvider>
);

export default App;
