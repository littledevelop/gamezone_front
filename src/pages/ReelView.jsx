
import { useEffect, useState } from "react";
import api from "../api/axios";

function ReelView({ qrCode }) {

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [shareMessage, setShareMessage] = useState("");

    const handleShare = async () => {
        try {
            if (navigator.share) {
                await navigator.share({
                    title: "Your GameZone gameplay reel",
                    url: window.location.href,
                });
                return;
            }

            await navigator.clipboard.writeText(window.location.href);
            setShareMessage("Reel link copied. You can now share it.");
        } catch (shareError) {
            if (shareError.name !== "AbortError") {
                setShareMessage(
                    "Unable to share automatically. Copy the reel link from your browser."
                );
            }
        }
    };

    useEffect(() => {
        const loadReel = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get(
                    `/qr-codes/reel/${qrCode}`
                );

                if (response.data?.success && response.data?.data) {
                    setData(response.data.data);
                } else {
                    setError(
                        response.data?.message || "Reel is unavailable."
                    );
                }
            } catch (err) {
                console.error("Reel loading error:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load this reel. Please try again."
                );
            } finally {
                setLoading(false);
            }
        };

        if (qrCode) {
            loadReel();
        }
    }, [qrCode]);

    if (!qrCode) {
        return (
            <div style={styles.center}>
                <h2>Video Unavailable</h2>
                <p>Invalid QR code.</p>
            </div>
        );
    }

    if (loading) {
        return (
            <div style={styles.center}>
                <h2>Loading your gameplay...</h2>
            </div>
        );
    }

    if (error || !data?.reel_url) {
        return (
            <div style={styles.center}>
                <h2>Video Unavailable</h2>
                <p>{error || "The gameplay video could not be found."}</p>
            </div>
        );
    }

    const downloadUrl = data.reel_url.replace(
        "/video/upload/",
        "/video/upload/fl_attachment/"
    );

    return (
        <div style={styles.page}>
            <div style={styles.card}>
                <h1>Your Gameplay Reel</h1>

                <video
                    src={data.reel_url}
                    controls
                    playsInline
                    preload="metadata"
                    style={styles.video}
                >
                    Your browser does not support video playback.
                </video>

                <div style={styles.actions}>
                    <a
                        href={downloadUrl}
                        download={`gamezone-reel-${data.session_id}.mp4`}
                        style={styles.actionButton}
                    >
                        Download reel
                    </a>
                    <button
                        type="button"
                        onClick={handleShare}
                        style={styles.actionButton}
                    >
                        Share reel
                    </button>
                </div>

                {shareMessage && (
                    <p role="status">{shareMessage}</p>
                )}

                <h2>{data.game_name}</h2>

                <p>
                    <strong>Player:</strong> {data.player_name}
                </p>

                <p>
                    <strong>Station:</strong> {data.station_name}
                </p>

                <p>Enjoy your gameplay highlights!</p>
                {data.expires_at && (
                    <p>
                        Download your reel before{" "}
                        {new Date(data.expires_at).toLocaleString()} to keep
                        a copy.
                    </p>
                )}
            </div>
        </div>
    );
}

const styles = {
    page: {
        minHeight: "100vh",
        background: "#070A3A",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "20px",
        boxSizing: "border-box",
    },
    card: {
        background: "white",
        color: "#070A3A",
        padding: "24px",
        borderRadius: "16px",
        width: "100%",
        maxWidth: "650px",
        textAlign: "center",
        boxSizing: "border-box",
    },
    video: {
        width: "100%",
        maxHeight: "75vh",
        background: "#000",
        borderRadius: "12px",
        display: "block",
    },
    actions: {
        display: "flex",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: "12px",
        marginTop: "16px",
    },
    actionButton: {
        border: "none",
        borderRadius: "8px",
        background: "#65E51B",
        color: "#070A3A",
        cursor: "pointer",
        font: "inherit",
        fontWeight: "700",
        padding: "12px 18px",
        textDecoration: "none",
    },
    center: {
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        padding: "20px",
    },
};

export default ReelView;
