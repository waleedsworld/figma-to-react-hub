import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AbTestProvider } from "@/hooks/use-ab-test";

// Admin Pages — code-split so each route ships only when visited.
const Index = lazy(() => import("./pages/Index"));
const Posts = lazy(() => import("./pages/Posts"));
const CreateBusiness = lazy(() => import("./pages/CreateBusiness"));
const Clients = lazy(() => import("./pages/Clients"));
const Topics = lazy(() => import("./pages/Topics"));
const Analytics = lazy(() => import("./pages/Analytics"));
const Calendar = lazy(() => import("./pages/Calendar"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Client Pages
const ClientLogin = lazy(() => import("./pages/client/ClientLogin"));
const ClientDashboard = lazy(() => import("./pages/client/ClientDashboard"));
const ClientPosts = lazy(() => import("./pages/client/ClientPosts"));
const ClientAnalytics = lazy(() => import("./pages/client/ClientAnalytics"));
const ClientImages = lazy(() => import("./pages/client/ClientImages"));
const ClientProfile = lazy(() => import("./pages/client/ClientProfile"));
const ClientSettings = lazy(() => import("./pages/client/ClientSettings"));
import { ClientLayout } from "./components/client/ClientLayout";

const queryClient = new QueryClient();

// Lightweight fallback shown while a route chunk loads.
const RouteFallback = () => (
  <div className="flex min-h-screen w-full items-center justify-center">
    <div
      className="h-8 w-8 animate-spin rounded-full border-2 border-muted border-t-primary"
      role="status"
      aria-label="Loading"
    />
  </div>
);

// Admin Layout Component
const AdminLayout = ({ children }: { children: React.ReactNode }) => (
  <SidebarProvider>
    <div className="flex min-h-screen w-full">
      <AppSidebar />
      <main className="flex-1 overflow-x-hidden">
        <header className="sticky top-0 z-10 flex h-12 sm:h-14 items-center justify-between border-b bg-background px-3 sm:px-4">
          <SidebarTrigger />
          <ThemeToggle />
        </header>
        {children}
      </main>
    </div>
  </SidebarProvider>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AbTestProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Client Routes (Root) */}
          <Route path="/" element={<ClientLogin />} />
          <Route element={<ClientLayout />}>
            <Route path="/dashboard" element={<ClientDashboard />} />
            <Route path="/posts" element={<ClientPosts />} />
            <Route path="/analytics" element={<ClientAnalytics />} />
            <Route path="/images" element={<ClientImages />} />
            <Route path="/profile" element={<ClientProfile />} />
            <Route path="/settings" element={<ClientSettings />} />
          </Route>

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <AdminLayout>
                <Index />
              </AdminLayout>
            }
          />
          <Route
            path="/admin/posts"
            element={
              <AdminLayout>
                <Posts />
              </AdminLayout>
            }
          />
          <Route
            path="/admin/topics"
            element={
              <AdminLayout>
                <Topics />
              </AdminLayout>
            }
          />
          <Route
            path="/admin/clients"
            element={
              <AdminLayout>
                <Clients />
              </AdminLayout>
            }
          />
          <Route
            path="/admin/calendar"
            element={
              <AdminLayout>
                <Calendar />
              </AdminLayout>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <AdminLayout>
                <Analytics />
              </AdminLayout>
            }
          />
          <Route
            path="/admin/create-business"
            element={
              <AdminLayout>
                <CreateBusiness />
              </AdminLayout>
            }
          />
          <Route
            path="/admin/connect-social"
            element={
              <AdminLayout>
                <Index />
              </AdminLayout>
            }
          />
          <Route
            path="/admin/help"
            element={
              <AdminLayout>
                <Index />
              </AdminLayout>
            }
          />

          {/* Catch-all */}
          <Route path="*" element={<NotFound />} />
        </Routes>
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </AbTestProvider>
  </QueryClientProvider>
);

export default App;
