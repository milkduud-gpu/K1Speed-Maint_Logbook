import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRoute from "./routes/RoleRoute";
import NotFound from "./pages/NotFound";
import AppLayout from "./components/AppLayout";
import ComingSoon from "./pages/ComingSoon";
import Dashboard from "./pages/Dashboard";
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
                                <Route path="/karts" element={<ComingSoon />} />
                                <Route path="/maintenance" element={<ComingSoon />} />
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
