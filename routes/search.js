const express = require("express");
const axios = require("axios");
const Search = require("../models/Search");
const { isAuthenticated } = require("../middleware/auth");

const router = express.Router();

//  GET TOP SEARCHES

// Public route
router.get("/top-searches", async (req, res) => {
  try {
    console.log("📊 Fetching top searches...");

    const topSearches = await Search.aggregate([
      {
        // Group by search term and count occurrences
        $group: {
          _id: "$term",
          count: { $sum: 1 },
        },
      },
      {
        // Sort by count (highest first)
        $sort: { count: -1 },
      },
      {
        // Limit to top 5
        $limit: 5,
      },
      {
        // Rename _id to term
        $project: {
          _id: 0,
          term: "$_id",
          count: 1,
        },
      },
    ]);

    console.log(`✅ Found ${topSearches.length} top searches`);
    res.json({ topSearches });
  } catch (error) {
    console.error("❌ Top searches error:", error);
    res.status(500).json({
      error: "Failed to fetch top searches",
      message: error.message,
    });
  }
});

// ===== SEARCH IMAGES =====
// Protected route
router.post("/search", isAuthenticated, async (req, res) => {
  try {
    const { term } = req.body;

    // Validate input
    if (!term || term.trim() === "") {
      return res.status(400).json({
        error: "Search term is required",
      });
    }

    const searchTerm = term.trim().toLowerCase();
    console.log(`🔍 User ${req.user.name} searching for: "${searchTerm}"`);

    // Step 1: Save search to database
    await Search.create({
      userId: req.user._id,
      term: searchTerm,
    });
    console.log("✅ Search saved to database");

    // Step 2: Call Unsplash API
    console.log("📡 Calling Unsplash API...");
    const unsplashResponse = await axios.get(
      "https://api.unsplash.com/search/photos",
      {
        params: {
          query: searchTerm,
          per_page: 30,
          page: 1,
        },
        headers: {
          Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`,
        },
      }
    );

    // Step 3: Format results
    const results = unsplashResponse.data.results.map((photo) => ({
      id: photo.id,
      urls: {
        regular: photo.urls.regular,
        small: photo.urls.small,
        thumb: photo.urls.thumb,
      },
      alt_description: photo.alt_description || photo.description || "Image",
      user: {
        name: photo.user.name,
        username: photo.user.username,
        profile_link: photo.user.links.html,
      },
      links: {
        download: photo.links.download,
        html: photo.links.html,
      },
    }));

    console.log(`✅ Found ${results.length} images from Unsplash`);

    // Step 4: Send response
    res.json({
      term: searchTerm,
      count: unsplashResponse.data.total,
      results,
    });
  } catch (error) {
    console.error("❌ Search error:", error.response?.data || error.message);

    // Handle specific errors
    if (error.response?.status === 401) {
      return res.status(500).json({
        error: "Unsplash API authentication failed",
        message: "Please check your UNSPLASH_ACCESS_KEY",
      });
    }

    if (error.response?.status === 403) {
      return res.status(500).json({
        error: "Unsplash API rate limit exceeded",
        message: "Please try again later",
      });
    }

    res.status(500).json({
      error: "Search failed",
      message: "Please try again",
    });
  }
});

// GET USER SEARCH HISTORY

// Protected route
router.get("/history", isAuthenticated, async (req, res) => {
  try {
    console.log(`📜 Fetching history for user: ${req.user.name}`);

    // Get user's searches, sorted by newest first
    const history = await Search.find({ userId: req.user._id })
      .select("term timestamp")
      .sort({ timestamp: -1 })
      .limit(20);

    console.log(`✅ Found ${history.length} searches in history`);
    res.json({ history });
  } catch (error) {
    console.error("❌ History error:", error);
    res.status(500).json({
      error: "Failed to fetch search history",
      message: error.message,
    });
  }
});

module.exports = router;
