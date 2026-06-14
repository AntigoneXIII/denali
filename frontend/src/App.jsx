import { BrowserRouter, Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import EntityDetail from "./pages/EntityDetail";
import CurrencyPage from "./pages/CurrencyPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/app" element={<Dashboard />} />
        <Route path="/app/currency" element={<CurrencyPage />} />
        <Route path="/app/entity/:id" element={<EntityDetail />} />
      </Routes>
    </BrowserRouter>
  );
}
