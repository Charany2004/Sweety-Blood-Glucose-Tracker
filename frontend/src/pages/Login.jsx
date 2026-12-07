
import { useState } from "react";
import axios from "axios";
import { Link, useNavigate, useLocation } from "react-router-dom";

function Login() {
    const navigate = useNavigate();
    const location = useLocation();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setLoading(true);

        try {
            const response = await axios.post(
                "http://localhost:5000/api/auth/login",
                {
                    email: email.trim(),
                    password
                }
            );

            localStorage.setItem("token", response.data.token);

            localStorage.setItem(
                "user",
                JSON.stringify(response.data.user)
            );

            navigate("/dashboard");

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to login. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">

            {/* LEFT BRANDING SECTION */}
            <section className="auth-visual">

                <div className="auth-brand">
                    <div className="auth-brand-icon">✿</div>
                    <div>
                        <h2>Sweety</h2>
                        <span>HEALTH TRACKER</span>
                    </div>
                </div>

                <div className="auth-visual-content">
                    <span className="auth-eyebrow">
                        YOUR HEALTH, YOUR JOURNEY
                    </span>

                    <h1>
                        Take care of
                        <br />
                        your health,
                        <br />
                        <span>one day at a time.</span>
                    </h1>

                    <p>
                        Monitor your blood glucose, understand your
                        readings and make every step of your health
                        journey count.
                    </p>

                    <div className="auth-flower">
                        ✿
                    </div>
                </div>

                <div className="auth-visual-footer">
                    <span>✿</span>
                    Your personal health companion
                </div>

            </section>

            {/* RIGHT LOGIN SECTION */}
            <section className="auth-form-section">

                <div className="auth-card">

                    <div className="auth-mobile-brand">
                        <span>✿</span> Sweety
                    </div>

                    <div className="auth-heading">
                        <span className="section-eyebrow">
                            WELCOME BACK
                        </span>

                        <h1>Sign in to Sweety</h1>

                        <p>
                            Enter your account details to continue
                            your health journey.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit}>

                        {/* REGISTRATION SUCCESS MESSAGE */}
                        {location.state?.message && (
                            <div className="auth-success" role="status">
                                {location.state.message}
                            </div>
                        )}

                        <div className="auth-field">
                            <label>Email Address</label>

                            <input
                                type="email"
                                placeholder="Enter your email address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label>Password</label>

                            <div className="password-wrapper">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                        </div>

                        {message && (
                            <div className="auth-error" role="alert">
                                {message}
                            </div>
                        )}

                        <div className="forgot-password-link">
                            <Link to="/forgot-password">
                                Forgot Password?
                            </Link>
                        </div>

                        <button
                            type="submit"
                            className="auth-submit-button"
                            disabled={loading}
                        >
                            {loading ? "Signing in..." : "Sign In →"}
                        </button>

                    </form>

                    <div className="auth-switch">
                        Don't have an account?
                        <Link to="/register"> Create Account</Link>
                    </div>

                    <div className="auth-security">
                        <span>♡</span>
                        Your health information deserves care and privacy.
                    </div>

                </div>

            </section>

        </div>
    );
}

export default Login;
