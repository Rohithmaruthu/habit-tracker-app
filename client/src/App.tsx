import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import NotFound from "@/pages/not-found";
import { AuthProvider, useAuth } from "./hooks/use-auth";
import { AppSidebar } from "./components/layout/app-sidebar";

// Pages
import AuthPage from "./pages/auth";
import Dashboard from "./pages/dashboard";
import ManageHabits from "./pages/manage-habits";
import Progress from "./pages/progress";

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-12 w-12 rounded-full border-4 border-primary border-t-transparent animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background text-foreground">
        <AppSidebar />
        <div className="flex-1 flex flex-col relative overflow-hidden">
          <header className="h-16 border-b border-border/50 bg-background/50 backdrop-blur-xl flex items-center px-4 sticky top-0 z-40">
            <SidebarTrigger className="hover:bg-muted p-2 rounded-lg transition-colors" />
          </header>
          <main className="flex-1 overflow-y-auto w-full relative">
            <Component />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" render={() => <ProtectedRoute component={Dashboard} />} />
      <Route path="/manage" render={() => <ProtectedRoute component={ManageHabits} />} />
      <Route path="/progress" render={() => <ProtectedRoute component={Progress} />} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Toaster />
      <TooltipProvider>
        <AuthProvider>
          <Router />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
