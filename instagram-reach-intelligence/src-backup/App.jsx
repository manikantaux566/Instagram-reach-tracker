import { Navigate, Route, Routes } from "react-router-dom";

import AppLayout from "./layouts/AppLayout";

import Dashboard from "./pages/Dashboard/Dashboard";
import Content from "./pages/Content/Content";
import AddContent from "./pages/AddContent/AddContent";
import Insights from "./pages/Insights/Insights";
import WeeklyAnalytics from "./pages/WeeklyAnalytics/WeeklyAnalytics";
import MonthlyAnalytics from "./pages/MonthlyAnalytics/MonthlyAnalytics";
import Data from "./pages/Data/Data";

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/content" element={<Content />} />
        <Route path="/add-content" element={<AddContent />} />
        <Route path="/insights" element={<Insights />} />
        <Route path="/weekly" element={<WeeklyAnalytics />} />
        <Route path="/monthly" element={<MonthlyAnalytics />} />
        <Route path="/data" element={<Data />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}

export default App;