import mongoose from "mongoose";

const educationSchema = new mongoose.Schema({
  degree: { type: String, required: true },
  university: { type: String, required: true },
  passingYear: { type: Number, required: true },
  percentage: { type: Number, required: true },
});

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    password: { type: String, required: true },
    gender: { type: String },
    dob: { type: Date },
    location: { type: String },
    education: [educationSchema],
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
