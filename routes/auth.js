const express = require("express");
const passport = require("passport");
const router = express.Router();

// GOOGLE OAUTH

router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
  })
);

//gpogle  callback
router.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect: `${process.env.CLIENT_URL}/login`,
    failureMessage: true,
  }),
  (req, res) => {
    console.log("✅ Google login successful");
    res.redirect(process.env.CLIENT_URL);
  }
);

//FACEBOOK OAUTH

router.get(
  "/facebook",
  passport.authenticate("facebook", {
    scope: ["email"],
  })
);

// Facebook callback
router.get(
  "/facebook/callback",
  passport.authenticate("facebook", {
    failureRedirect: `${process.env.CLIENT_URL}/login`,
  }),
  (req, res) => {
    console.log("✅ Facebook login successful");
    res.redirect(process.env.CLIENT_URL);
  }
);

// GITHUB OAUTH

router.get(
  "/github",
  passport.authenticate("github", {
    scope: ["user:email"],
  })
);

// GitHub callback
router.get(
  "/github/callback",
  passport.authenticate("github", {
    failureRedirect: `${process.env.CLIENT_URL}/login`,
  }),
  (req, res) => {
    console.log("✅ GitHub login successful");
    res.redirect(process.env.CLIENT_URL);
  }
);

// USER INFO

// Get current logged-in user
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

// Logout user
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
