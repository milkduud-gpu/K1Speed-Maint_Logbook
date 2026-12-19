import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRoute from "./routes/RoleRoute";
import NotFound from "./pages/NotFound";
import AppLayout from "./components/AppLayout";
import ComingSoon from "./pages/ComingSoon";
import Dashboard from "./pages/Dashboard";
import Karts from "./pages/Karts";
import KartDetail from "./pages/KartDetail";
import KartNew from "./pages/KartNew";
import KartEdit from "./pages/KartEdit";
import MaintenanceLogs from "./pages/MaintenanceLogs";
import MaintenanceLogDetail from "./pages/MaintenanceLogDetail";
import MaintenanceLogNew from "./pages/MaintenanceLogNew";
import MaintenanceLogEdit from "./pages/MaintenanceLogEdit";
import Login from "./pages/Login";
import Register from "./pages/Register";

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route element={<ProtectedRoute />}>
                        <Route element={<AppLayout />}>
                            <Route element={<RoleRoute />}>
                                <Route path="/" element={<Dashboard />} />
                                <Route path="/karts" element={<Karts />} />
                                <Route path="/karts/new" element={<KartNew />} />
                                <Route path="/karts/:id" element={<KartDetail />} />
                                <Route path="/karts/:id/edit" element={<KartEdit />} />
                                <Route path="/maintenance" element={<MaintenanceLogs />} />
                                <Route path="/maintenance/new" element={<MaintenanceLogNew />} />
                                <Route path="/maintenance/:id" element={<MaintenanceLogDetail />} />
                                <Route path="/maintenance/:id/edit" element={<MaintenanceLogEdit />} />
                                <Route path="/tasks" element={<ComingSoon />} />
                                <Route path="/calendar" element={<ComingSoon />} />
                                <Route path="/reports" element={<ComingSoon />} />
                                <Route path="/employees" element={<ComingSoon />} />
                            </Route>
                            <Route path="*" element={<NotFound />} />
                        </Route>
                    </Route>
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
