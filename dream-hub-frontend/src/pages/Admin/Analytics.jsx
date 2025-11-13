// src/pages//Analytics.jsx
import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line, Bar, Pie } from "react-chartjs-2"; // ONLY THESE
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
} from "@mui/material";
import PeopleIcon from "@mui/icons-material/People";
import WorkIcon from "@mui/icons-material/Work";
import AssignmentIcon from "@mui/icons-material/Assignment";
import ScoreIcon from "@mui/icons-material/Score";

// Register ChartJS
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Analytics = () => {
  const { api } = useContext(AuthContext);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get("/dashboard/admin/analytics");
        setData(res.data);
      } catch (err) {
        setError("Failed to load analytics");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [api]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={10}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "bottom" },
    },
  };

  const monthlyData = {
    labels: data.monthlyShortlisted.map((m) => m.month),
    datasets: [
      {
        label: "Shortlisted",
        data: data.monthlyShortlisted.map((m) => m.count),
        borderColor: "#3498db",
        backgroundColor: "rgba(52, 152, 219, 0.1)",
        tension: 0.3,
      },
    ],
  };

  const yearlyData = {
    labels: data.yearlyShortlisted.map((y) => y.year),
    datasets: [
      {
        label: "Shortlisted",
        data: data.yearlyShortlisted.map((y) => y.count),
        backgroundColor: "#2ecc71",
      },
    ],
  };

  const companyData = {
    labels: data.topCompanies.map((c) => c.company),
    datasets: [
      {
        data: data.topCompanies.map((c) => c.applications),
        backgroundColor: ["#3498db", "#2ecc71", "#f1c40f", "#e74c3c", "#9b59b6"],
      },
    ],
  };

  const skillsData = {
    labels: data.topSkills.map((s) => s.skill),
    datasets: [
      {
        label: "Jobs",
        data: data.topSkills.map((s) => s.jobs),
        backgroundColor: "#9b59b6",
      },
    ],
  };

  return (
    <Box sx={{ p: 3, backgroundColor: "#f5f7fa", minHeight: "100vh" }}>
      <Typography variant="h4" fontWeight="bold" color="#2c3e50" mb={4}>
        Admin Analytics Dashboard
      </Typography>

      {/* SUMMARY CARDS */}
      <Grid container spacing={3} mb={5}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: "linear-gradient(135deg, #3498db, #2980b9)" }}>
            <CardContent sx={{ color: "white" }}>
              <PeopleIcon sx={{ fontSize: 40 }} />
              <Typography variant="h5" fontWeight="bold">
                {data.totalUsers}
              </Typography>
              <Typography variant="body2">Total Users</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: "linear-gradient(135deg, #2ecc71, #27ae60)" }}>
            <CardContent sx={{ color: "white" }}>
              <WorkIcon sx={{ fontSize: 40 }} />
              <Typography variant="h5" fontWeight="bold">
                {data.totalJobs}
              </Typography>
              <Typography variant="body2">Active Jobs</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: "linear-gradient(135deg, #f1c40f, #f39c12)" }}>
            <CardContent sx={{ color: "white" }}>
              <AssignmentIcon sx={{ fontSize: 40 }} />
              <Typography variant="h5" fontWeight="bold">
                {data.totalApplications}
              </Typography>
              <Typography variant="body2">Applications</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: "linear-gradient(135deg, #9b59b6, #8e44ad)" }}>
            <CardContent sx={{ color: "white" }}>
              <ScoreIcon sx={{ fontSize: 40 }} />
              <Typography variant="h5" fontWeight="bold">
                {data.averageScore}%
              </Typography>
              <Typography variant="body2">Avg AI Score</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* CHARTS */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" mb={2}>
                Monthly Shortlisted
              </Typography>
              <Box sx={{ height: 300 }}>
                <Line data={monthlyData} options={chartOptions} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" mb={2}>
                Yearly Shortlisted
              </Typography>
              <Box sx={{ height: 300 }}>
                <Bar data={yearlyData} options={chartOptions} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" mb={2}>
                Top Companies
              </Typography>
              <Box sx={{ height: 300 }}>
                <Pie data={companyData} options={chartOptions} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" mb={2}>
                Top Skills
              </Typography>
              <Box sx={{ height: 300 }}>
                <Bar
                  data={skillsData}
                  options={{
                    ...chartOptions,
                    indexAxis: "y",
                  }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Analytics;