import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartProvider } from "@/context/CartContext";
import { CompareProvider } from "@/context/CompareContext";
import { Header } from "@/components/Header";
import { CompareBar } from "@/components/CompareBar";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import ProductListingPage from "@/pages/ProductListingPage";
import ProductDetailPage from "@/pages/ProductDetailPage";
import CartPage from "@/pages/CartPage";
import ComparePage from "@/pages/ComparePage";
import NotFound from "@/pages/NotFound";
import EmployeeActivity from "@/pages/employee/EmployeeActivity";
import EmployeeList from "@/pages/employee/EmployeeList";
import LegacyProductItemView from "@/pages/LegacyProductItemView";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <CartProvider>
        <CompareProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Header />
            <main>
              <Routes>
                <Route path="/" element={<ProductListingPage />} />
                <Route path="/products" element={<ProductListingPage />} />
                <Route path="/product/:slug" element={<ProductDetailPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/compare" element={<ComparePage />} />
                <Route path="/employee" element={<EmployeeList />} />
                <Route
                  path="/master/employee/:id"
                  element={<EmployeeActivity />}
                />
                <Route
                  path="/master/product_item_view"
                  element={<LegacyProductItemView />}
                />
                <Route
                  path="/public_html/master/product_item_view"
                  element={<LegacyProductItemView />}
                />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <CompareBar />
            <MobileBottomNav />
          </BrowserRouter>
        </CompareProvider>
      </CartProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
