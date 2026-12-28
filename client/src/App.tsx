import { Switch, Route, Router, useLocation } from "wouter";
import { useLocationProperty } from "wouter/use-browser-location";
import { lazy, Suspense, useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AdminProvider } from "@/lib/admin";
import { Layout } from "@/components/Layout";
import { NOT_FOUND, PAGES } from "@shared/pages";
import Home from "@/pages/Home";
import About from "@/pages/About";
import Products from "@/pages/Products";
import Exports from "@/pages/Exports";
import Gallery from "@/pages/Gallery";
import Updates from "@/pages/Updates";
import Contact from "@/pages/Contact";
import NotFound from "@/pages/not-found";

// Only the owner opens this page, so buyers do not download its code.
const Admin = lazy(() => import("@/pages/Admin"));

/** Starts each page at the top, or at the section named in the link. */
function ScrollToTarget() {
  const [location] = useLocation();
  const hash = useLocationProperty(() => window.location.hash);
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "auto" });
  }, [location, hash]);
  return null;
}

function PageTitle() {
  const [location] = useLocation();
  useEffect(() => {
    const meta = PAGES[location] ?? NOT_FOUND;
    document.title = meta.title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", meta.description);
  }, [location]);
  return null;
}

function AppRouter() {
  return (
    <Layout>
      <ScrollToTarget />
      <PageTitle />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/about" component={About} />
        <Route path="/products" component={Products} />
        <Route path="/exports" component={Exports} />
        <Route path="/gallery" component={Gallery} />
        <Route path="/updates" component={Updates} />
        <Route path="/contact" component={Contact} />
        <Route path="/admin">
          <Suspense fallback={<div className="min-h-svh" />}>
            <Admin />
          </Suspense>
        </Route>
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AdminProvider>
          <Toaster />
          <Router>
            <AppRouter />
          </Router>
        </AdminProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
