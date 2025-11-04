const GoogleStrategy = require("passport-google-oauth20").Strategy;
const FacebookStrategy = require("passport-facebook").Strategy;
const GitHubStrategy = require("passport-github2").Strategy;
const User = require("../models/User");

module.exports = function (passport) {
  // SERIALIZE USER

  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  //  DESERIALIZE USER
  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id);
      done(null, user);
    } catch (err) {
      done(err, null);
    }
  });

  // GOOGLE STRATEGY
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          console.log("🔵 Google OAuth - User data received");

          let user = await User.findOne({
            provider: "google",
            providerId: profile.id,
          });

          if (user) {
            console.log("✅ Existing user found:", user.name);
            return done(null, user);
          }

          user = await User.create({
            provider: "google",
            providerId: profile.id,
            name: profile.displayName,
            email: profile.emails[0].value,
            avatar: profile.photos[0]?.value,
          });

          console.log("✅ New user created:", user.name);
          done(null, user);
        } catch (err) {
          console.error("❌ Google OAuth Error:", err);
          done(err, null);
        }
      }
    )
  );

  // FACEBOOK STRATEGY
  passport.use(
    new FacebookStrategy(
      {
        clientID: process.env.FACEBOOK_APP_ID,
        clientSecret: process.env.FACEBOOK_APP_SECRET,
        callbackURL: process.env.FACEBOOK_CALLBACK_URL,
        profileFields: ["id", "displayName", "emails", "photos"],
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          console.log("🔵 Facebook OAuth - User data received");

          let user = await User.findOne({
            provider: "facebook",
            providerId: profile.id,
          });

          if (user) {
            console.log("✅ Existing user found:", user.name);
            return done(null, user);
          }

          user = await User.create({
            provider: "facebook",
            providerId: profile.id,
            name: profile.displayName,
            email: profile.emails?.[0]?.value || `${profile.id}@facebook.com`,
            avatar: profile.photos?.[0]?.value,
          });

          console.log("✅ New user created:", user.name);
          done(null, user);
        } catch (err) {
          console.error("❌ Facebook OAuth Error:", err);
          done(err, null);
        }
      }
    )
  );

  // GITHUB STRATEGY
  passport.use(
    new GitHubStrategy(
      {
        clientID: process.env.GITHUB_CLIENT_ID,
        clientSecret: process.env.GITHUB_CLIENT_SECRET,
        callbackURL: process.env.GITHUB_CALLBACK_URL,
        scope: ["user:email"],
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          console.log("🔵 GitHub OAuth - User data received");

          let user = await User.findOne({
            provider: "github",
            providerId: profile.id,
          });

          if (user) {
            console.log("✅ Existing user found:", user.name);
            return done(null, user);
          }

          user = await User.create({
            provider: "github",
            providerId: profile.id,
            name: profile.displayName || profile.username,
            email:
              profile.emails?.[0]?.value || `${profile.username}@github.com`,
            avatar: profile.photos?.[0]?.value,
          });

          console.log("✅ New user created:", user.name);
          done(null, user);
        } catch (err) {
          console.error("❌ GitHub OAuth Error:", err);
          done(err, null);
        }
      }
    )
  );
};
