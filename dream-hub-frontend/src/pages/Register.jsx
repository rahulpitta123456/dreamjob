import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";

const Register = () => {
  const { register } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    gender: "",
    dob: "",
    location: "",
    education: [
      { degree: "", university: "", passingYear: "", percentage: "" },
    ],
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleEduChange = (index, e) => {
    const { name, value } = e.target;
    const updatedEdu = [...formData.education];
    updatedEdu[index][name] = value;
    setFormData({ ...formData, education: updatedEdu });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await register(formData);
      alert(data.message);
    } catch (err) {
      alert(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="max-w-lg mx-auto mt-10 p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-center">Register</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input name="fullName" placeholder="Full Name" onChange={handleChange} className="w-full border p-2" required />
        <input name="email" type="email" placeholder="Email" onChange={handleChange} className="w-full border p-2" required />
        <input name="phone" placeholder="Phone" onChange={handleChange} className="w-full border p-2" required />
        <input name="password" type="password" placeholder="Password" onChange={handleChange} className="w-full border p-2" required />
        <input name="gender" placeholder="Gender" onChange={handleChange} className="w-full border p-2" />
        <input name="dob" type="date" onChange={handleChange} className="w-full border p-2" />
        <input name="location" placeholder="Location" onChange={handleChange} className="w-full border p-2" />

        <h3 className="font-semibold mt-4">Education Details</h3>
        {formData.education.map((edu, i) => (
          <div key={i} className="space-y-2">
            <input name="degree" placeholder="Degree" onChange={(e) => handleEduChange(i, e)} className="w-full border p-2" required />
            <input name="university" placeholder="University" onChange={(e) => handleEduChange(i, e)} className="w-full border p-2" required />
            <input name="passingYear" type="number" placeholder="Passing Year" onChange={(e) => handleEduChange(i, e)} className="w-full border p-2" required />
            <input name="percentage" type="number" placeholder="Percentage" onChange={(e) => handleEduChange(i, e)} className="w-full border p-2" required />
          </div>
        ))}

        <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">
          Register
        </button>
      </form>
    </div>
  );
};

export default Register;
