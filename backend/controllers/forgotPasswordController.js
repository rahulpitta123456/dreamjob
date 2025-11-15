
import nodemailer from "nodemailer";
import User from "../models/User.js";
import ForgotPassword from "../models/ForgotPassword.js";

export const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ message: "Email not registered" });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiration = new Date(Date.now() + 5 * 60 * 1000);

    await ForgotPassword.create({
      email,
      otp,
      otpExpiredTime: expiration
    });

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: "mohanpalli8008@gmail.com",
        pass: "xyxa acfc eini cyvi"
      }
    });

    await transporter.sendMail({
      to: email,
      subject: "OTP for Password Reset",
      text: `Your OTP is: ${otp} (Valid for 5 minutes)`
    });

    res.json({ message: "OTP sent successfully!" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const record = await ForgotPassword.findOne({ email, otp }).sort({
      createdAt: -1
    });

    if (!record)
      return res.status(400).json({ message: "Invalid OTP" });

    if (record.otpExpiredTime < new Date())
      return res.status(400).json({ message: "OTP expired" });

    res.json({ message: "OTP verified" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};
import bcrypt from "bcrypt";

export const resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    console.log("New password:", newPassword);

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    // Hash new password before saving
    const hashedPassword = await bcrypt.hash(newPassword, 10);
   console.log(hashedPassword);
    user.password = hashedPassword;
    await user.save();

    res.json({ message: "Password reset successful!" });
  } catch (error) {
    console.error("Reset Password Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
