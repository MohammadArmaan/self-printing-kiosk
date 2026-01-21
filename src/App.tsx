import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { PrintSessionProvider } from "@/context/PrintSessionContext";
import Index from "./pages/Index";
import UploadScreen from "./pages/UploadScreen";
import NotFound from "./pages/NotFound";
import KioskScreen from "./pages/KioskScreen";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <PrintSessionProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/kiosk" element={<KioskScreen />} />
            <Route path="/upload" element={<UploadScreen />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </PrintSessionProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
