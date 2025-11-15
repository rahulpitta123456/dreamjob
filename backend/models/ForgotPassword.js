import mongoose from "mongoose";

const ForgotPasswordSchema = new mongoose.Schema(
  {
    email: { type: String, required: true },
    otp: { type: String, required: true },
    otpExpiredTime: { type: Date, required: true }
  },
  { timestamps: true }
);

export default mongoose.model("ForgotPassword", ForgotPasswordSchema);
