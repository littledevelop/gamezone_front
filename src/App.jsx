import { useState } from "react";
import Dashboard from "./components/Dashboard.jsx";
import Login from "./pages/Login.jsx";
import VideoView from "./pages/VideoView.jsx";
import "./styles/App.css";
import QRDisplay from "./pages/QRDisplay.jsx";
import QRKiosk from "./pages/QRKiosk.jsx";
import ReelView from "./pages/ReelView.jsx";

const storedTokenIsValid = (storedToken) => {
    if (!storedToken) return false;

    try {
        const payload = JSON.parse(
            atob(storedToken.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
        );

        return (
            typeof payload.exp !== "number" ||
            payload.exp * 1000 > Date.now()
        );
    } catch {
        return false;
    }
};

function App() {
    const storedToken = localStorage.getItem("token");
    let tokenIsValid = storedTokenIsValid(storedToken);

    if (storedToken && !tokenIsValid) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
    }

    const [isLoggedIn, setIsLoggedIn] = useState(
        tokenIsValid
    );

    const handleLogin = () => {
        setIsLoggedIn(true);
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setIsLoggedIn(false);
    };

    // Public video page opened from QR code
    const path = window.location.pathname;

    if (path === "/qr-display") {
        return <QRKiosk />;
    }

    if (path.startsWith("/qr/")) {
        const qrCode = path.replace("/qr/", "");

        return <QRDisplay qrCode={qrCode} />;
    }

    if (path.startsWith("/video/")) {
        const qrCode = path.replace("/video/", "");

        return <VideoView qrCode={qrCode} />;
    }

    // Public reel page opened from reel QR code
    if (path.startsWith("/reel/")) {
        const qrCode = path.replace("/reel/", "");

        return <ReelView qrCode={qrCode} />;
    }

    return (
        <div>
            {isLoggedIn ? (
                <Dashboard onLogout={handleLogout} />
            ) : (
                <Login onLogin={handleLogin} />
            )}
        </div>
    );
}

export default App;
