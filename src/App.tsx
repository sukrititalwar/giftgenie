import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Landing from "./pages/Landing";
import OccasionSelect from "./pages/OccasionSelect";
import InputHub from "./pages/InputHub";
import Questionnaire from "./pages/Questionnaire";
import Processing from "./pages/Processing";
import Results from "./pages/Results";
import SharePage from "./pages/SharePage";
import NotFound from "./pages/NotFound";
import ContributeHub from "./pages/ContributeHub";
import Contribute from "./pages/Contribute";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/occasion" element={<OccasionSelect />} />
          <Route path="/input" element={<InputHub />} />
          <Route path="/questionnaire" element={<Questionnaire />} />
          <Route path="/processing" element={<Processing />} />
          <Route path="/results" element={<Results />} />
          <Route path="/collab-hub" element={<ContributeHub />} />
          <Route path="/contribute" element={<Contribute />} />
          <Route path="/share" element={<SharePage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
