import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Layout from "@/components/layout";
import Home from "@/pages/home";
import ChatList from "@/pages/chat";
import ChatRoom from "@/pages/chat/[id]";
import StudyPlansList from "@/pages/studyplans";
import StudyPlanDetail from "@/pages/studyplans/[id]";
import SubjectsBrowser from "@/pages/subjects";
import GradesCalculator from "@/pages/grades";
import GoalsPage from "@/pages/goals";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/chat" component={ChatList} />
      <Route path="/chat/:id" component={ChatRoom} />
      <Route path="/studyplans" component={StudyPlansList} />
      <Route path="/studyplans/:id" component={StudyPlanDetail} />
      <Route path="/subjects" component={SubjectsBrowser} />
      <Route path="/grades" component={GradesCalculator} />
      <Route path="/goals" component={GoalsPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Layout>
            <Router />
          </Layout>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
