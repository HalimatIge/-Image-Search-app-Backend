const express = require("express");
const passport = require("passport");
const router = express.Router();

const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

console.log("🔧 Auth routes loaded with CLIENT_URL:", CLIENT_URL);

// GOOGLE OAUTH
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
  }),
);

router.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect: `${CLIENT_URL}/login?error=auth_failed`,
    successRedirect: `${CLIENT_URL}/auth/callback`,
  }),
);
//facebook oath
router.get(
  "/facebook",
  passport.authenticate("facebook", { scope: ["email"] }),
);

router.get(
  "/facebook/callback",
  passport.authenticate("facebook", {
    failureRedirect: `${CLIENT_URL}/login?error=auth_failed`,
    successRedirect: `${CLIENT_URL}/auth/callback`,
  }),
);

// GITHUB OAUTH
router.get(
  "/github",
  passport.authenticate("github", {
    scope: ["user:email"],
  }),
);

router.get(
  "/github/callback",
  passport.authenticate("github", {
    failureRedirect: `${CLIENT_URL}/login?error=auth_failed`,
    successRedirect: `${CLIENT_URL}/auth/callback`,
  }),
);

// USER INFO
router.get("/user", (req, res) => {
  if (req.isAuthenticated()) {
    res.json({
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      provider: req.user.provider,
      avatar: req.user.avatar,
    });
  } else {
    res.status(401).json({ error: "Not authenticated" });
  }
});

// LOGOUT
router.get("/logout", (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: "Logout failed" });
    }
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Session destroy failed" });
      }
      res.clearCookie("connect.sid");
      res.json({ message: "Logged out successfully" });
    });
  });
});

module.exports = router;
