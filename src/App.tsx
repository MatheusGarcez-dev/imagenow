import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { RootLayout } from "@/pages/RootLayout";
import { HomePage } from "@/pages/HomePage";

const AboutPage = lazy(() =>
  import("@/pages/AboutPage").then((m) => ({ default: m.AboutPage })),
);
const PartnershipsPage = lazy(() =>
  import("@/pages/PartnershipsPage").then((m) => ({ default: m.PartnershipsPage })),
);
const GalleriesPage = lazy(() =>
  import("@/pages/GalleriesPage").then((m) => ({ default: m.GalleriesPage })),
);
const PrivacyPage = lazy(() =>
  import("@/pages/PrivacyPage").then((m) => ({ default: m.PrivacyPage })),
);

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={null}>
        <Routes>
          <Route element={<RootLayout />}>
            <Route index element={<HomePage />} />
            <Route path="quem-somos" element={<AboutPage />} />
            <Route path="parcerias" element={<PartnershipsPage />} />
            <Route path="galerias" element={<GalleriesPage />} />
            <Route path="politica-de-privacidade" element={<PrivacyPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
