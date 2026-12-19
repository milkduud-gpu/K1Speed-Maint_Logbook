import Logo from "./Logo";

// Shared white card on a light gray page, used by Login and Register.
function AuthLayout({ title, children }) {
    return (
        <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-6">
            <div className="w-full max-w-md">
                <div className="bg-dark text-white rounded-t-lg py-4 flex flex-col items-center gap-1">
                    <Logo className="h-10" />
                    <span className="text-sm font-semibold tracking-wide">Maintenance Logbook</span>
                </div>
                <div className="bg-white rounded-b-lg shadow p-8">
                    <h1 className="text-2xl font-bold mb-6">{title}</h1>
                    {children}
                </div>
            </div>
        </div>
    );
}

export default AuthLayout;
