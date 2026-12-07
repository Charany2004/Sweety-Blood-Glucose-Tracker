
import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [message, setMessage] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    // Password conditions
    const passwordChecks = [
        {
            label: "At least 8 characters",
            valid: formData.password.length >= 8
        },
        {
            label: "One uppercase letter (A-Z)",
            valid: /[A-Z]/.test(formData.password)
        },
        {
            label: "One lowercase letter (a-z)",
            valid: /[a-z]/.test(formData.password)
        },
        {
            label: "One number (0-9)",
            valid: /\d/.test(formData.password)
        },
        {
            label: "One special character (@, #, $ etc.)",
            valid: /[@$!%*?&#]/.test(formData.password)
        }
    ];

    const isPasswordValid = passwordChecks.every(
        (check) => check.valid
    );

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });

        setMessage("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        if (!isPasswordValid) {
            setMessage("Please meet all password requirements.");
            return;
        }

        setLoading(true);

        try {
            const response = await axios.post(
                "http://localhost:5000/api/auth/register",
                {
                    ...formData,
                    name: formData.name.trim(),
                    email: formData.email.trim()
                }
            );

            navigate("/login", {
                state: {
                    message: response.data.message ||
                        "Registration successful! Please log in."
                }
            });

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Registration failed. Please try again."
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
                        A HEALTHIER YOU STARTS HERE
                    </span>

                    <h1>
                        Your health
                        <br />
                        journey begins
                        <br />
                        <span>with one step.</span>
                    </h1>

                    <p>
                        Create your personal account to record glucose
                        readings, monitor your progress and understand
                        your health better.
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

            {/* RIGHT REGISTRATION SECTION */}
            <section className="auth-form-section">

                <div className="auth-card">

                    <div className="auth-mobile-brand">
                        <span>✿</span> Sweety
                    </div>

                    <div className="auth-heading">

                        <span className="section-eyebrow">
                            GET STARTED
                        </span>

                        <h1>Create your account</h1>

                        <p>
                            Join Sweety and start taking care of
                            your health journey.
                        </p>

                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="auth-field">
                            <label>Full Name</label>

                            <input
                                type="text"
                                name="name"
                                placeholder="Enter your full name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label>Email Address</label>

                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email address"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label>Password</label>

                            <div className="password-wrapper">
                                <input
                                    type={
                                        showPassword ? "text" : "password"
                                    }
                                    name="password"
                                    placeholder="Create a strong password"
                                    value={formData.password}
                                    onChange={handleChange}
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

                        {/* PASSWORD REQUIREMENTS */}
                        <div className="password-requirements">
                            <p>Password must contain:</p>

                            {passwordChecks.map((check, index) => (
                                <div
                                    key={index}
                                    className={`password-check ${
                                        check.valid ? "valid" : "invalid"
                                    }`}
                                >
                                    <span>
                                        {check.valid ? "✓" : "○"}
                                    </span>
                                    {check.label}
                                </div>
                            ))}
                        </div>

                        {message && (
                            <div className="auth-error" role="alert">
                                {message}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="auth-submit-button"
                            disabled={loading || !isPasswordValid}
                        >
                            {loading
                                ? "Creating Account..."
                                : "Create Account →"}
                        </button>

                    </form>

                    <div className="auth-switch">
                        Already have an account?
                        <Link to="/login"> Sign In</Link>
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

export default Register;
