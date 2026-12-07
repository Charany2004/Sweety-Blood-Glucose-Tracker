
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";


const API = "http://localhost:5000/api/reports";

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

function Reports() {
    const navigate = useNavigate();

    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const [reportType, setReportType] = useState("daily");

    const [selectedDate, setSelectedDate] = useState(
        new Date().toLocaleDateString("en-CA")
    );

    const [report, setReport] = useState(null);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const fetchReport = async () => {
        if (!token) {
            navigate("/login");
            return;
        }

        setLoading(true);
        setMessage("");
        setReport(null);

        try {
            const response = await api.get(
                `/${reportType}`,
                {
                    params: { date: selectedDate }
                }
            );

            setReport(response.data);

            if (response.data.statistics.total_readings === 0) {
                setMessage("No readings found for this period.");
            }

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to load report."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!token) {
            navigate("/login");
        }
    }, [token, navigate]);

    if (!token) return null;

    const statistics = report?.statistics;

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
                        className="nav-item"
                        onClick={() => navigate("/dashboard")}
                    >
                        <span>▦</span> Dashboard
                    </button>

                    <button
                        className="nav-item active"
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
                        onClick={() => {
                            localStorage.removeItem("token");
                            localStorage.removeItem("user");
                            navigate("/login");
                        }}
                    >
                        ↗ Logout
                    </button>

                </div>

            </aside>

            {/* MAIN CONTENT */}
            <main className="main-panel">

                <header className="topbar">

                    <div>
                        <span className="topbar-label">
                            HEALTH ANALYTICS
                        </span>

                        <h2>Glucose Reports</h2>
                    </div>

                    <button
                        className="secondary-button"
                        onClick={() => navigate("/dashboard")}
                    >
                        ← Back to Dashboard
                    </button>

                </header>

                {/* WELCOME BANNER */}
                <section className="welcome-banner reports-banner">

                    <div>
                        <span className="welcome-tag">
                            UNDERSTAND YOUR HEALTH BETTER
                        </span>

                        <h1>Your Health Insights 🌿</h1>

                        <p>
                            Review your glucose history, monitor your
                            readings and understand your health trends
                            through your personal reports.
                        </p>
                    </div>

                    <div className="welcome-decoration">
                        ▤
                    </div>

                </section>

                {/* REPORT FILTER */}
                <section className="content-card report-filter-card">

                    <div className="section-heading">

                        <div>
                            <span className="section-eyebrow">
                                REPORT GENERATOR
                            </span>

                            <h2>Generate Your Report</h2>

                            <p>
                                Choose a report type and date to view
                                your glucose statistics.
                            </p>
                        </div>

                        <div className="form-heading-icon">⌕</div>

                    </div>

                    <div className="modern-reading-form">

                        <div className="form-field">
                            <label>Select Report Type</label>

                            <select
                                value={reportType}
                                onChange={(e) =>
                                    setReportType(e.target.value)
                                }
                            >
                                <option value="daily">
                                    Daily Report
                                </option>

                                <option value="month-to-date">
                                    Month-to-date Report
                                </option>

                                <option value="monthly">
                                    Previous Month Report
                                </option>
                            </select>
                        </div>

                        <div className="form-field">
                            <label>Select Date</label>

                            <input
                                type="date"
                                value={selectedDate}
                                max={new Date().toLocaleDateString("en-CA")}
                                onChange={(e) =>
                                    setSelectedDate(e.target.value)
                                }
                            />
                        </div>

                        <div className="report-generate-action">

                            <button
                                className="primary-button generate-button"
                                onClick={fetchReport}
                                disabled={loading}
                            >
                                {loading
                                    ? "Generating Report..."
                                    : "✦ Generate Report"}
                            </button>

                        </div>

                    </div>

                    {message && (
                        <p className="dashboard-message" role="status">
                            {message}
                        </p>
                    )}

                </section>

                {/* REPORT RESULTS */}
                {statistics && (

                    <section className="report-results">

                        <div className="section-heading">

                            <div>
                                <span className="section-eyebrow">
                                    YOUR RESULTS
                                </span>

                                <h2>Glucose Summary</h2>

                                <p>
                                    Your selected report statistics.
                                </p>
                            </div>

                            <span className="count-badge">
                                {reportType === "daily"
                                    ? "Daily Report"
                                    : reportType === "month-to-date"
                                        ? "Month-to-date"
                                        : "Previous Month"}
                            </span>

                        </div>

                        {/* STATISTICS CARDS */}
                        <div className="stats-grid report-stats-grid">

                            <div className="stat-card">
                                <div className="stat-icon">↑</div>
                                <p>Highest Reading</p>
                                <h2>{statistics.highest ?? "--"}</h2>
                                <span>mg/dl</span>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon">↓</div>
                                <p>Lowest Reading</p>
                                <h2>{statistics.lowest ?? "--"}</h2>
                                <span>mg/dl</span>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon">∿</div>
                                <p>Average Reading</p>
                                <h2>{statistics.average ?? "--"}</h2>
                                <span>mg/dl</span>
                            </div>

                            <div className="stat-card">
                                <div className="stat-icon">▤</div>
                                <p>Total Readings</p>
                                <h2>{statistics.total_readings}</h2>
                                <span>Recorded readings</span>
                            </div>

                        </div>

                        {/* DAILY READING DETAILS */}
                        {reportType === "daily" && (

                            <section className="content-card history-card">

                                <div className="section-heading">

                                    <div>
                                        <span className="section-eyebrow">
                                            DAILY ACTIVITY
                                        </span>

                                        <h2>Reading Details</h2>

                                        <p>
                                            Individual glucose measurements
                                            for the selected date.
                                        </p>
                                    </div>

                                </div>

                                {report.readings.length === 0 ? (

                                    <div className="empty-state">
                                        <div>♡</div>
                                        <h3>No readings available</h3>
                                        <p>
                                            There are no glucose readings
                                            for this date.
                                        </p>
                                    </div>

                                ) : (

                                    <div className="modern-table-wrapper">

                                        <table className="modern-table">

                                            <thead>
                                                <tr>
                                                    <th>Time Slot</th>
                                                    <th>Glucose Value</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {report.readings.map(
                                                    (reading) => (
                                                        <tr key={reading.id}>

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

                                                        </tr>
                                                    )
                                                )}
                                            </tbody>

                                        </table>

                                    </div>

                                )}

                            </section>

                        )}

                    </section>

                )}

                {!report && !loading && !message && (

                    <div className="report-placeholder">
                        <div>✿</div>

                        <h3>Your reports will appear here</h3>

                        <p>
                            Select your report type and date, then click
                            Generate Report to view your results.
                        </p>
                    </div>

                )}

                <footer className="dashboard-footer">
                    <p>✿ Sweety · Your health, your journey.</p>
                </footer>

            </main>

        </div>
    );
}

export default Reports;
