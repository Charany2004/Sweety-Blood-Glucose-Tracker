const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});

const sendOTPEmail = async (email, otp) => {
  return transporter.sendMail({
    from: `"Sweety Health Tracker" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Sweety - Password Reset OTP",
    text: `Your Sweety password reset OTP is ${otp}. It is valid for 5 minutes.`,
  });
};

module.exports = { sendOTPEmail };