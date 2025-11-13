// src/components/RecentJobsCarousel.jsx
import React, { useEffect, useState, useContext, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  Button,
  Skeleton,
  IconButton,
  Alert,
} from "@mui/material";
import WorkIcon from "@mui/icons-material/Work";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import AccessTimeIcon from "@mui/icons-material/AccessTime";

const CARD_WIDTH = 300;               // includes gap
const AUTO_SCROLL_INTERVAL = 3000;    // 3 seconds

const RecentJobsCarousel = () => {
  const { api } = useContext(AuthContext);
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const containerRef = useRef(null);
  const intervalRef = useRef(null);

  // ---------- FETCH ----------
  useEffect(() => {
    const fetchRecentJobs = async () => {
      try {
        const res = await api.get("/jobs/recent?limit=8");
        setJobs(res.data);
        setError("");
      } catch (err) {
        console.error("Failed to load recent jobs:", err);
        setError("Failed to load recent jobs");
      } finally {
        setLoading(false);
      }
    };
    fetchRecentJobs();
  }, [api]);

  // ---------- AUTO-SCROLL ----------
  useEffect(() => {
    if (loading || error || jobs.length === 0) return;

    const startAutoScroll = () => {
      intervalRef.current = setInterval(() => {
        if (containerRef.current) {
          const maxScroll =
            containerRef.current.scrollWidth - containerRef.current.clientWidth;
          const next = containerRef.current.scrollLeft + CARD_WIDTH;

          if (next >= maxScroll) {
            // loop back to start
            containerRef.current.scrollTo({ left: 0, behavior: "smooth" });
          } else {
            containerRef.current.scrollTo({ left: next, behavior: "smooth" });
          }
        }
      }, AUTO_SCROLL_INTERVAL);
    };

    startAutoScroll();

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [loading, error, jobs]);

  // ---------- MANUAL SCROLL ----------
  const scroll = (direction) => {
    if (!containerRef.current) return;
    const amount = direction === "left" ? -CARD_WIDTH : CARD_WIDTH;
    containerRef.current.scrollBy({ left: amount, behavior: "smooth" });
  };

  // ---------- RENDER ----------
  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h5" fontWeight="bold" mb={3} color="#2c3e50">
          Recently Added Jobs
        </Typography>
        <Box display="flex" gap={2} overflow="hidden">
          {[...Array(4)].map((_, i) => (
            <Skeleton
              key={i}
              variant="rectangular"
              width={280}
              height={200}
              sx={{ borderRadius: 2 }}
            />
          ))}
        </Box>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  if (jobs.length === 0) return null;

  return (
    <Box sx={{ p: 3, bgcolor: "#f8f9fa" }}>
      <Typography variant="h5" fontWeight="bold" mb={3} color="#2c3e50">
        Recently Added Jobs
      </Typography>

      <Box position="relative">
        {/* LEFT ARROW */}
        <IconButton
          onClick={() => scroll("left")}
          sx={{
            position: "absolute",
            left: -20,
            top: "50%",
            transform: "translateY(-50%)",
            bgcolor: "white",
            boxShadow: 3,
            zIndex: 10,
            "&:hover": { bgcolor: "#f0f0f0" },
          }}
        >
          ←
        </IconButton>

        {/* CARDS CONTAINER */}
        <Box
          ref={containerRef}
          sx={{
            display: "flex",
            gap: 2,
            overflowX: "hidden",          // hide scrollbar
            scrollBehavior: "smooth",
            py: 1,
            "&::-webkit-scrollbar": { display: "none" },
            msOverflowStyle: "none",
            scrollbarWidth: "none",
          }}
        >
          {jobs.map((job) => (
            <Card
              key={job.id}
              sx={{
                minWidth: 280,
                maxWidth: 280,
                borderRadius: 3,
                boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                transition: "transform 0.25s, box-shadow 0.25s",
                "&:hover": {
                  transform: "translateY(-6px)",
                  boxShadow: "0 12px 20px rgba(0,0,0,0.12)",
                },
                bgcolor: "#ffffff",
              }}
            >
              <CardContent sx={{ p: 2.5 }}>
                {/* TITLE + ICON */}
                <Box display="flex" alignItems="center" mb={1.5}>
                  <WorkIcon sx={{ color: "#9c27b0", mr: 1, fontSize: 20 }} />
                  <Typography
                    variant="h6"
                    fontWeight={600}
                    noWrap
                    sx={{ color: "#2c3e50" }}
                  >
                    {job.title}
                  </Typography>
                </Box>

                {/* COMPANY */}
                <Typography
                  variant="body2"
                  color="#555"
                  mb={1}
                  sx={{ fontWeight: 500 }}
                >
                  {job.company}
                </Typography>

                {/* LOCATION */}
                <Box display="flex" alignItems="center" mb={1}>
                  <LocationOnIcon
                    sx={{ fontSize: 16, color: "#777", mr: 0.5 }}
                  />
                  <Typography variant="caption" color="#777">
                    {job.location}
                  </Typography>
                </Box>

                {/* DATE */}
                <Box display="flex" alignItems="center" mb={2}>
                  <AccessTimeIcon
                    sx={{ fontSize: 16, color: "#777", mr: 0.5 }}
                  />
                  <Typography variant="caption" color="#777">
                    {new Date(job.createdAt).toLocaleDateString()}
                  </Typography>
                </Box>

                {/* SKILLS */}
                <Box display="flex" gap={0.5} flexWrap="wrap" mb={2}>
                  {job.skills.slice(0, 3).map((skill, i) => (
                    <Chip
                      key={i}
                      label={skill}
                      size="small"
                      sx={{
                        bgcolor: "#e8f5e8",
                        color: "#27ae60",
                        fontSize: "0.7rem",
                        height: 22,
                      }}
                    />
                  ))}
                  {job.skills.length > 3 && (
                    <Chip
                      label={`+${job.skills.length - 3}`}
                      size="small"
                      sx={{
                        bgcolor: "#f0f0f0",
                        fontSize: "0.7rem",
                        height: 22,
                      }}
                    />
                  )}
                </Box>

                {/* VIEW JOB BUTTON */}
                <Button
                  variant="contained"
                  size="small"
                  fullWidth
                  onClick={() =>
                    navigate(`/apply/${job.id}`) // → http://localhost:5173/apply/<id>
                  }
                  sx={{
                    bgcolor: "#9c27b0",
                    textTransform: "none",
                    fontWeight: 600,
                    "&:hover": { bgcolor: "#7b1fa2" },
                  }}
                >
                  View Job
                </Button>
              </CardContent>
            </Card>
          ))}
        </Box>

        {/* RIGHT ARROW */}
        <IconButton
          onClick={() => scroll("right")}
          sx={{
            position: "absolute",
            right: -20,
            top: "50%",
            transform: "translateY(-50%)",
            bgcolor: "white",
            boxShadow: 3,
            zIndex: 10,
            "&:hover": { bgcolor: "#f0f0f0" },
          }}
        >
          →
        </IconButton>
      </Box>
    </Box>
  );
};

export default RecentJobsCarousel;