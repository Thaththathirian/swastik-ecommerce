import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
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

/* ── Master pages ── */
import ProductItemView      from "@/pages/master/ProductItemView";
import ProductItemEdit      from "@/pages/master/ProductItemEdit";
import ProductCategoryView  from "@/pages/master/ProductCategoryView";
import ProductBrandView     from "@/pages/master/ProductBrandView";
import ProductGroupView     from "@/pages/master/ProductGroupView";
import ProductModelView     from "@/pages/master/ProductModelView";
import ProductCollectionView from "@/pages/master/ProductCollectionView";
import PrimaryRackView      from "@/pages/master/PrimaryRackView";
import SubRackView          from "@/pages/master/SubRackView";
import BinNumberView        from "@/pages/master/BinNumberView";
import TaxView              from "@/pages/master/TaxView";
import UnitView             from "@/pages/master/UnitView";

const queryClient = new QueryClient();

/* Pages that use the ERP layout (no ecommerce header/footer) */
const ERP_PATHS = [
  "/master/product_item_view",
  "/master/product_item_add",
  "/master/product_item_edit",
  "/master/product_category_view",
  "/master/product_brand_view",
  "/master/product_group_view",
  "/master/product_model_view",
  "/master/product_collection_view",
  "/master/primary_rack_view",
  "/master/sub_rack_view",
  "/master/bin_number_view",
  "/master/tax_view",
  "/master/unit_view",
  "/employee",
  "/master/employee",
];

function isERPPath(pathname: string) {
  return ERP_PATHS.some(p => pathname.startsWith(p));
}

function AppRoutes() {
  const { pathname } = useLocation();
  const erpMode = isERPPath(pathname);

  return (
    <>
      {!erpMode && <Header />}
      <main>
        <Routes>
          {/* ── E-commerce routes ── */}
          <Route path="/"         element={<ProductListingPage />} />
          <Route path="/products" element={<ProductListingPage />} />
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/cart"    element={<CartPage />} />
          <Route path="/compare" element={<ComparePage />} />

          {/* ── Employee routes ── */}
          <Route path="/employee"            element={<EmployeeList />} />
          <Route path="/master/employee/:id" element={<EmployeeActivity />} />

          {/* ── Master / Product Master routes ── */}
          <Route path="/master/product_item_view"         element={<ProductItemView />} />
          <Route path="/master/product_item_add"         element={<ProductItemEdit />} />
          <Route path="/master/product_item_edit/:id"   element={<ProductItemEdit />} />
          <Route path="/master/product_category_view"   element={<ProductCategoryView />} />
          <Route path="/master/product_brand_view"      element={<ProductBrandView />} />
          <Route path="/master/product_group_view"      element={<ProductGroupView />} />
          <Route path="/master/product_model_view"      element={<ProductModelView />} />
          <Route path="/master/product_collection_view" element={<ProductCollectionView />} />
          <Route path="/master/primary_rack_view"       element={<PrimaryRackView />} />
          <Route path="/master/sub_rack_view"           element={<SubRackView />} />
          <Route path="/master/bin_number_view"         element={<BinNumberView />} />
          <Route path="/master/tax_view"                element={<TaxView />} />
          <Route path="/master/unit_view"               element={<UnitView />} />

          {/* ── Legacy redirect ── */}
          <Route path="/public_html/master/product_item_view" element={<LegacyProductItemView />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!erpMode && <CompareBar />}
      {!erpMode && <MobileBottomNav />}
    </>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <CartProvider>
        <CompareProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter basename="/ERP/public_html/swastik-ecommerce">
            <AppRoutes />
          </BrowserRouter>
        </CompareProvider>
      </CartProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
