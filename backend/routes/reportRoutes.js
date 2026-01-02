const express = require("express");
const multer = require("multer");
const Report = require("../models/Report");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

/* =====================================================
   IMAGE UPLOAD CONFIG (UNCHANGED)
===================================================== */
const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

/* =====================================================
   CREATE REPORT – Citizen (UNCHANGED)
===================================================== */
router.post("/", auth, upload.single("image"), async (req, res) => {
  try {
    if (req.user.role !== "Citizen") {
      return res.status(403).json("Only citizens can report issues");
    }

    const report = await Report.create({
      issue: req.body.issue,
      wasteType: req.body.wasteType,
      location: req.body.location,
      image: req.file ? req.file.filename : null,
      createdBy: req.user.id,
      status: "Under Review",
    });

    res.json(report);
  } catch (err) {
    console.error("Create report error:", err);
    res.status(500).json("Failed to create report");
  }
});

/* =====================================================
   GET ALL REPORTS – NGO + Admin
   ✅ ID restored
   ✅ Priority scoring added
   ✅ Hotspot color added
===================================================== */
router.get("/", auth, async (req, res) => {
  try {
    const reports = await Report.find()
      .populate("createdBy", "username role")
      .sort({ createdAt: 1 });

    const enrichedReports = reports.map((r) => {
      // 🔥 STATUS SCORE
      let statusScore = 0;
      if (r.status === "Under Review") statusScore = 40;
      if (r.status === "Action Planned") statusScore = 25;
      if (r.status === "Resolved") statusScore = 0;

      // 🔥 TIME SCORE
      const daysOpen = r.createdAt
        ? Math.floor((Date.now() - r.createdAt) / (1000 * 60 * 60 * 24))
        : 0;

      const timeScore =
        r.status !== "Resolved" ? Math.min(daysOpen * 2, 30) : 0;

      const priorityScore = statusScore + timeScore;

      // 🔥 PRIORITY LEVEL + COLOR
      let priorityLevel = "low";
      let markerColor = "green";

      if (priorityScore >= 60) {
        priorityLevel = "high";
        markerColor = "red";
      } else if (priorityScore >= 30) {
        priorityLevel = "medium";
        markerColor = "blue";
      }

      return {
        id: r._id, // ✅ RESTORE ID FOR FRONTEND
        ...r._doc,
        priorityScore,
        priorityLevel,
        markerColor,
      };
    });

    res.json(enrichedReports);
  } catch (err) {
    console.error("Fetch reports error:", err);
    res.status(500).json("Failed to fetch reports");
  }
});

/* =====================================================
   GET REPORTS FOR LOGGED-IN CITIZEN (UNCHANGED)
===================================================== */
router.get("/my", auth, async (req, res) => {
  try {
    const reports = await Report.find({
      createdBy: req.user.id,
    }).sort({ createdAt: -1 });

    res.json(reports);
  } catch (err) {
    console.error("Citizen reports error:", err);
    res.status(500).json("Failed to fetch citizen reports");
  }
});

/* =====================================================
   ASSIGN VOLUNTEER – NGO (UNCHANGED)
===================================================== */
router.put("/assign/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== "NGO") {
      return res.status(403).json("Only NGO can assign volunteers");
    }

    await Report.findByIdAndUpdate(req.params.id, {
      assignedVolunteer: req.body.volunteer,
      status: "Action Planned",
    });

    res.json("Volunteer assigned");
  } catch (err) {
    console.error("Assign volunteer error:", err);
    res.status(500).json("Failed to assign volunteer");
  }
});

/* =====================================================
   UPDATE STATUS – NGO + Admin (FIXED)
===================================================== */
router.put("/status/:id", auth, async (req, res) => {
  try {
    if (!["NGO", "Admin"].includes(req.user.role)) {
      return res.status(403).json("Only NGO or Admin can update status");
    }

    const updatedReport = await Report.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );

    if (!updatedReport) {
      return res.status(404).json("Report not found");
    }

    res.json(updatedReport);
  } catch (err) {
    console.error("Status update error:", err);
    res.status(500).json("Failed to update status");
  }
});

/* =====================================================
   DELETE REPORT – Admin (UNCHANGED)
===================================================== */
router.delete("/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== "Admin") {
      return res.status(403).json("Only Admin can delete");
    }

    await Report.findByIdAndDelete(req.params.id);
    res.json("Deleted successfully");
  } catch (err) {
    console.error("Delete report error:", err);
    res.status(500).json("Failed to delete report");
  }
});

/* =====================================================
   NGO / ADMIN DASHBOARD STATS (UNCHANGED)
===================================================== */
router.get("/stats/summary", auth, async (req, res) => {
  try {
    if (!["NGO", "Admin"].includes(req.user.role)) {
      return res.status(403).json("Access denied");
    }

    const totalReports = await Report.countDocuments();
    const reported = await Report.countDocuments({ status: "Under Review" });
    const actionPlanned = await Report.countDocuments({
      status: "Action Planned",
    });
    const resolved = await Report.countDocuments({ status: "Resolved" });
    const hotspots = await Report.distinct("location");

    res.json({
      totalReports,
      reported,
      actionPlanned,
      resolved,
      totalHotspots: hotspots.length,
    });
  } catch (err) {
    console.error("Stats error:", err);
    res.status(500).json("Failed to load dashboard stats");
  }
});

module.exports = router;
