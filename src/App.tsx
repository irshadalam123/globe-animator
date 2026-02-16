import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppLayout } from "./shared/components/Layout/AppLayout";
import LandingPage from "./pages/landing";
import GlobeAnimation from "./pages/globe-animation";
import MapAnimation from "./pages/map-animation";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/globe-animation"
          element={
            <AppLayout>
              <GlobeAnimation />
            </AppLayout>
          }
        />
        <Route
          path="/map-animation"
          element={
            <AppLayout>
              <MapAnimation />
            </AppLayout>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
