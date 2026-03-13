// server/routes/collections.js
const express = require("express");
const router = express.Router();
const Collection = require("../models/Collection");
const { isAuthenticated } = require("../middleware/auth");

// Get user's collections
router.get("/", isAuthenticated, async (req, res) => {
  try {
    const collections = await Collection.find({ user: req.user._id }).sort({
      updatedAt: -1,
    });
    res.json({ collections });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new collection
router.post("/", isAuthenticated, async (req, res) => {
  try {
    const { name, description, isPublic } = req.body;

    const collection = new Collection({
      name,
      description,
      user: req.user._id,
      isPublic,
    });

    await collection.save();
    res.status(201).json({ collection });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add image to collection
router.post("/:collectionId/images", isAuthenticated, async (req, res) => {
  try {
    const { image } = req.body;
    const collection = await Collection.findOne({
      _id: req.params.collectionId,
      user: req.user._id,
    });

    if (!collection) {
      return res.status(404).json({ error: "Collection not found" });
    }

    // Check if image already exists
    const exists = collection.images.some((img) => img.imageId === image.id);
    if (!exists) {
      collection.images.push({
        imageId: image.id,
        urls: image.urls,
        description: image.description,
        user: {
          name: image.user.name,
          username: image.user.username,
        },
      });
      collection.updatedAt = Date.now();
      if (!collection.coverImage) {
        collection.coverImage = image.urls.small;
      }
      await collection.save();
    }

    res.json({ collection });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remove image from collection
router.delete(
  "/:collectionId/images/:imageId",
  isAuthenticated,
  async (req, res) => {
    try {
      const collection = await Collection.findOne({
        _id: req.params.collectionId,
        user: req.user._id,
      });

      if (!collection) {
        return res.status(404).json({ error: "Collection not found" });
      }

      collection.images = collection.images.filter(
        (img) => img.imageId !== req.params.imageId,
      );

      // Update cover image if needed
      if (collection.coverImage && collection.images.length > 0) {
        collection.coverImage = collection.images[0].urls.small;
      } else {
        collection.coverImage = null;
      }

      collection.updatedAt = Date.now();
      await collection.save();

      res.json({ collection });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
);

// Delete collection
router.delete("/:collectionId", isAuthenticated, async (req, res) => {
  try {
    await Collection.findOneAndDelete({
      _id: req.params.collectionId,
      user: req.user._id,
    });
    res.json({ message: "Collection deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
