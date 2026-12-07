
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:5000/api";

const api = axios.create({
    baseURL: API
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            window.location.assign("/login");
        }

        return Promise.reject(error);
    }
);

function Dashboard() {
    const navigate = useNavigate();

    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const today = new Date().toLocaleDateString("en-CA");

    const [readings, setReadings] = useState([]);
    const [message, setMessage] = useState("");
    const [editingId, setEditingId] = useState(null);

    const [formData, setFormData] = useState({
        reading_date: today,
        time_slot: "Morning",
        glucose_value: ""
    });

    const fetchReadings = async () => {
        try {
            const response = await api.get("/readings");
            setReadings(response.data.readings);
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to fetch readings."
            );
        }
    };

    useEffect(() => {
        if (!token) {
            navigate("/login");
            return;
        }

        fetchReadings();
    }, []);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const resetForm = () => {
        setEditingId(null);
        setFormData({
            reading_date: today,
            time_slot: "Morning",
            glucose_value: ""
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        try {
            const payload = {
                ...formData,
                glucose_value: Number(formData.glucose_value)
            };

            if (editingId) {
                await api.put(`/readings/${editingId}`, payload);
                setMessage("Reading updated successfully.");
            } else {
                await api.post("/readings", payload);
                setMessage("Reading added successfully.");
            }

            resetForm();
            await fetchReadings();

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Something went wrong."
            );
        }
    };

    const handleEdit = (reading) => {
        setEditingId(reading.id);

        setFormData({
            reading_date: String(reading.reading_date).slice(0, 10),
            time_slot: reading.time_slot,
            glucose_value: reading.glucose_value
        });

        setMessage("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this reading?"
        );

        if (!confirmed) return;

        try {
            await api.delete(`/readings/${id}`);
            setMessage("Reading deleted successfully.");
            await fetchReadings();

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to delete reading."
            );
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    const todayReadings = readings.filter(
        (reading) =>
            String(reading.reading_date).slice(0, 10) === today
    );

    const latestReading = readings.length
        ? readings[0].glucose_value
        : "--";

    if (!token) return null;

    return (
        <div className="app-layout">

            {/* SIDEBAR */}
            <aside className="sidebar">

                <div className="brand">
                    <div className="brand-icon">✿</div>
                    <div>
                        <h2>Sweety</h2>
                        <span>HEALTH TRACKER</span>
                    </div>
                </div>

                <p className="sidebar-label">MENU</p>

                <nav className="sidebar-nav">
                    <button
                        className="nav-item active"
                        onClick={() => navigate("/dashboard")}
                    >
                        <span>▦</span> Dashboard
                    </button>

                    <button
                        className="nav-item"
                        onClick={() => navigate("/reports")}
                    >
                        <span>▤</span> Reports
                    </button>
                </nav>

                <div className="sidebar-bottom">
                    <div className="profile-mini">
                        <div className="avatar">
                            {(user.name || "P").charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <strong>{user.name || "Patient"}</strong>
                            <span>Personal account</span>
                        </div>
                    </div>

                    <button
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        ↗ Logout
                    </button>
                </div>

            </aside>

            {/* MAIN CONTENT */}
            <main className="main-panel">

                <header className="topbar">
                    <div>
                        <span className="topbar-label">YOUR HEALTH SPACE</span>
                        <h2>Dashboard</h2>
                    </div>

                    <div className="topbar-date">
                        <span>◷</span>
                        {new Date().toLocaleDateString("en-IN", {
                            weekday: "long",
                            day: "numeric",
                            month: "long",
                            year: "numeric"
                        })}
                    </div>
                </header>

                {/* WELCOME BANNER */}
                <section className="welcome-banner">
                    <div>
                        <span className="welcome-tag">
                            YOUR DAILY HEALTH COMPANION
                        </span>

                        <h1>Hello, {user.name || "there"}! 🌿</h1>

                        <p>
                            Every small step counts. Keep track of your
                            glucose readings and stay informed about your
                            health journey.
                        </p>
                    </div>

                    <div className="welcome-decoration">
                        <span>✿</span>
                    </div>
                </section>

                {/* SUMMARY CARDS */}
                <section className="stats-grid">

                    <div className="stat-card">
                        <div className="stat-icon">◷</div>
                        <p>Today's Readings</p>
                        <h2>{todayReadings.length}</h2>
                        <span>Recorded today</span>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon">▤</div>
                        <p>Total Readings</p>
                        <h2>{readings.length}</h2>
                        <span>Your complete history</span>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon">♡</div>
                        <p>Latest Reading</p>
                        <h2>{latestReading}</h2>
                        <span>Glucose in mg/dl</span>
                    </div>

                </section>

                {/* READING FORM */}
                <section className="content-card">

                    <div className="section-heading">
                        <div>
                            <span className="section-eyebrow">
                                GLUCOSE MONITORING
                            </span>

                            <h2>
                                {editingId
                                    ? "Update your reading"
                                    : "Add a new reading"}
                            </h2>

                            <p>
                                Enter your glucose measurement below.
                            </p>
                        </div>

                        <div className="form-heading-icon">＋</div>
                    </div>

                    <form
                        className="modern-reading-form"
                        onSubmit={handleSubmit}
                    >

                        <div className="form-field">
                            <label>Date</label>
                            <input
                                type="date"
                                name="reading_date"
                                value={formData.reading_date}
                                max={today}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-field">
                            <label>Time Slot</label>
                            <select
                                name="time_slot"
                                value={formData.time_slot}
                                onChange={handleChange}
                                required
                            >
                                <option value="Morning">
                                    Morning (fasting)
                                </option>
                                <option value="After breakfast">
                                    After breakfast
                                </option>
                                <option value="After lunch">
                                    After lunch
                                </option>
                                <option value="After dinner">
                                    After dinner
                                </option>
                            </select>
                        </div>

                        <div className="form-field">
                            <label>Glucose Value (mg/dl)</label>
                            <input
                                type="number"
                                name="glucose_value"
                                placeholder="e.g. 110"
                                min="40"
                                max="600"
                                step="1"
                                value={formData.glucose_value}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-actions">
                            <button
                                type="submit"
                                className="primary-button"
                            >
                                {editingId
                                    ? "✓ Update Reading"
                                    : "+ Add Reading"}
                            </button>

                            {editingId && (
                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={() => {
                                        resetForm();
                                        setMessage("");
                                    }}
                                >
                                    Cancel
                                </button>
                            )}
                        </div>

                    </form>

                    {message && (
                        <p className="dashboard-message" role="status">
                            {message}
                        </p>
                    )}

                </section>

                {/* READING HISTORY */}
                <section className="content-card history-card">

                    <div className="section-heading history-heading">
                        <div>
                            <span className="section-eyebrow">
                                YOUR ACTIVITY
                            </span>

                            <h2>Reading History</h2>

                            <p>
                                Review and manage your glucose records.
                            </p>
                        </div>

                        <span className="count-badge">
                            {readings.length} records
                        </span>
                    </div>

                    {readings.length === 0 ? (
                        <div className="empty-state">
                            <div>♡</div>
                            <h3>No readings yet</h3>
                            <p>
                                Add your first glucose reading to get started.
                            </p>
                        </div>
                    ) : (
                        <div className="modern-table-wrapper">
                            <table className="modern-table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Time Slot</th>
                                        <th>Glucose Value</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {readings.map((reading) => (
                                        <tr key={reading.id}>
                                            <td>
                                                {String(
                                                    reading.reading_date
                                                ).slice(0, 10)}
                                            </td>

                                            <td>
                                                <span className="time-badge">
                                                    {reading.time_slot}
                                                </span>
                                            </td>

                                            <td>
                                                <strong>
                                                    {reading.glucose_value}
                                                </strong>
                                                <span className="unit-label">
                                                    mg/dl
                                                </span>
                                            </td>

                                            <td>
                                                <div className="table-actions">
                                                    <button
                                                        className="edit-button"
                                                        onClick={() =>
                                                            handleEdit(reading)
                                                        }
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        className="delete-button"
                                                        onClick={() =>
                                                            handleDelete(reading.id)
                                                        }
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                </section>

                <footer className="dashboard-footer">
                    <p>✿ Sweety · Your health, your journey.</p>
                </footer>

            </main>
        </div>
    );
}

export default Dashboard;
