import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";

// Shell around every logged-in page: sidebar on the left, header on top,
// and the current page rendered in the light gray content area.
function AppLayout() {
    return (
        <div className="flex min-h-screen">
            <Sidebar />
            <div className="flex-1 flex flex-col min-w-0">
                <Header />
                <main className="flex-1 bg-surface p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default AppLayout;
