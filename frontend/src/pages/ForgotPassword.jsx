
import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function ForgotPassword() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [resetToken, setResetToken] = useState("");
    const [step, setStep] = useState(1);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSendOTP = async (e) => {
        e.preventDefault();
        setMessage("");
        setLoading(true);

        try {
            const response = await axios.post(
                "http://localhost:5000/api/password/send-otp",
                { email: email.trim() }
            );

            setMessage(response.data.message);

            if (response.data.message ===
                "OTP sent successfully to your registered email.") {
                setStep(2);
            }

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to send OTP. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        setMessage("");
        setLoading(true);

        try {
            const response = await axios.post(
                "http://localhost:5000/api/password/verify-otp",
                {
                    email: email.trim(),
                    otp
                }
            );

            setResetToken(response.data.resetToken);
            setMessage(response.data.message);
            setStep(3);

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "OTP verification failed."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setMessage("");
        setLoading(true);

        const passwordRegex =
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;

        if (!passwordRegex.test(password)) {
            setMessage(
                "Password must contain at least 8 characters, uppercase, lowercase, number and special character."
            );
            setLoading(false);
            return;
        }

        try {
            const response = await axios.post(
                "http://localhost:5000/api/password/reset-password",
                {
                    email: email.trim(),
                    newPassword: password,
                    resetToken
                }
            );

            navigate("/login", {
                state: {
                    message: response.data.message
                }
            });

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to reset password."
            );
        } finally {
            setLoading(false);
        }
    };

    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="auth-page">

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
                        ACCOUNT SECURITY
                    </span>

                    <h1>
                        Your account,
                        <br />
                        <span>always protected.</span>
                    </h1>

                    <p>
                        Reset your password securely and continue
                        your health journey with Sweety.
                    </p>

                    <div className="auth-flower">✿</div>
                </div>

                <div className="auth-visual-footer">
                    <span>✿</span>
                    Your personal health companion
                </div>
            </section>

            <section className="auth-form-section">
                <div className="auth-card">

                    <div className="auth-mobile-brand">
                        <span>✿</span> Sweety
                    </div>

                    <div className="auth-heading">
                        <span className="section-eyebrow">
                            RESET PASSWORD
                        </span>

                        <h1>
                            {step === 1 && "Forgot password?"}
                            {step === 2 && "Verify your OTP"}
                            {step === 3 && "Create new password"}
                        </h1>

                        <p>
                            {step === 1 &&
                                "Enter your registered email to receive a verification code."}

                            {step === 2 &&
                                "Enter the 6-digit OTP sent to your registered email."}

                            {step === 3 &&
                                "Choose a strong new password for your account."}
                        </p>
                    </div>

                    {step === 1 && (
                        <form onSubmit={handleSendOTP}>
                            <div className="auth-field">
                                <label>Email Address</label>

                                <input
                                    type="email"
                                    placeholder="Enter your registered email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="auth-submit-button"
                                disabled={loading}
                            >
                                {loading ? "Sending OTP..." : "Send OTP →"}
                            </button>
                        </form>
                    )}

                    {step === 2 && (
                        <form onSubmit={handleVerifyOTP}>
                            <div className="auth-field">
                                <label>6-Digit OTP</label>

                                <input
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={6}
                                    placeholder="Enter OTP"
                                    value={otp}
                                    onChange={(e) =>
                                        setOtp(e.target.value.replace(/\D/g, ""))
                                    }
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="auth-submit-button"
                                disabled={loading || otp.length !== 6}
                            >
                                {loading ? "Verifying..." : "Verify OTP →"}
                            </button>
                        </form>
                    )}

                    {step === 3 && (
                        <form onSubmit={handleResetPassword}>
                            <div className="auth-field">
                                <label>New Password</label>

                                <div className="password-wrapper">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter new password"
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

                                <p className="password-hint">
                                    Minimum 8 characters, uppercase,
                                    lowercase, number and special character.
                                </p>
                            </div>

                            <button
                                type="submit"
                                className="auth-submit-button"
                                disabled={loading}
                            >
                                {loading ? "Resetting..." : "Reset Password →"}
                            </button>
                        </form>
                    )}

                    {message && (
                        <div className="auth-error" role="alert">
                            {message}
                        </div>
                    )}

                    <div className="auth-switch">
                        Remember your password?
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

export default ForgotPassword;
