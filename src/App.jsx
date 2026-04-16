import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Dashboard from "./pages/Dashboard";
import Revue from "./pages/Revue";
import Archives from "./pages/Archives";
import SearchPage from "./pages/SearchPage";
import Profile from "./pages/Profile";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Stats from "./pages/Stats";
import AdminSources from "./pages/admin/Sources";
import AdminUsers from "./pages/admin/Users";
import AdminScheduler from "./pages/admin/Scheduler";
import AdminLogs from "./pages/admin/Logs";
const queryClient = new QueryClient();
const App = () => (<QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />}/>
          <Route path="/dashboard" element={<Dashboard />}/>
          <Route path="/revue" element={<Revue />}/>
          <Route path="/archives" element={<Archives />}/>
          <Route path="/search" element={<SearchPage />}/>
          <Route path="/profile" element={<Profile />}/>
          <Route path="/login" element={<Login />}/>
          <Route path="/register" element={<Register />}/>
          <Route path="/stats" element={<Stats />}/>
          <Route path="/admin/sources" element={<AdminSources />}/>
          <Route path="/admin/users" element={<AdminUsers />}/>
          <Route path="/admin/scheduler" element={<AdminScheduler />}/>
          <Route path="/admin/logs" element={<AdminLogs />}/>
          <Route path="*" element={<NotFound />}/>
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>);
export default App;
