import logo from "../assets/k1speed-logo.webp";

// K1 Speed logo from the approved wireframe. Pass a Tailwind height class to resize it.
function Logo({ className = "h-10" }) {
    return <img src={logo} alt="K1 Speed" className={`w-auto ${className}`} />;
}

export default Logo;
