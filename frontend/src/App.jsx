import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRoute from "./routes/RoleRoute";
import NotFound from "./pages/NotFound";
import AppLayout from "./components/AppLayout";
import Dashboard from "./pages/Dashboard";
import Karts from "./pages/Karts";
import KartDetail from "./pages/KartDetail";
import KartNew from "./pages/KartNew";
import KartEdit from "./pages/KartEdit";
import MaintenanceLogs from "./pages/MaintenanceLogs";
import MaintenanceLogDetail from "./pages/MaintenanceLogDetail";
import MaintenanceLogNew from "./pages/MaintenanceLogNew";
import MaintenanceLogEdit from "./pages/MaintenanceLogEdit";
import Tasks from "./pages/Tasks";
import TaskDetail from "./pages/TaskDetail";
import TaskNew from "./pages/TaskNew";
import TaskEdit from "./pages/TaskEdit";
import Calendar from "./pages/Calendar";
import CalendarEventDetail from "./pages/CalendarEventDetail";
import CalendarEventNew from "./pages/CalendarEventNew";
import CalendarEventEdit from "./pages/CalendarEventEdit";
import Reports from "./pages/Reports";
import Employees from "./pages/Employees";
import Account from "./pages/Account";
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
                                <Route path="/tasks" element={<Tasks />} />
                                <Route path="/tasks/new" element={<TaskNew />} />
                                <Route path="/tasks/:id" element={<TaskDetail />} />
                                <Route path="/tasks/:id/edit" element={<TaskEdit />} />
                                <Route path="/calendar" element={<Calendar />} />
                                <Route path="/calendar/new" element={<CalendarEventNew />} />
                                <Route path="/calendar/:id" element={<CalendarEventDetail />} />
                                <Route path="/calendar/:id/edit" element={<CalendarEventEdit />} />
                                <Route path="/reports" element={<Reports />} />
                                <Route path="/employees" element={<Employees />} />
                                <Route path="/account" element={<Account />} />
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
