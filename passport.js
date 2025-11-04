const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const GitHubStrategy = require("passport-github2").Strategy;
// const FacebookStrategy = require('passport-facebook').Strategy;
const User = require("./models/User");

passport.serializeUser((user, done) => {
  done(null, user.id);
});
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id).exec();
    done(null, user);
  } catch (err) {
    done(err);
  }
});

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: `${process.env.CLIENT_URL}/auth/google/callback`,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          let user = await User.findOne({
            provider: "google",
            providerId: profile.id,
          });
          if (!user) {
            user = await User.create({
              provider: "google",
              providerId: profile.id,
              displayName: profile.displayName,
              email:
                (profile.emails &&
                  profile.emails[0] &&
                  profile.emails[0].value) ||
                undefined,
              photo:
                (profile.photos &&
                  profile.photos[0] &&
                  profile.photos[0].value) ||
                undefined,
            });
          }
          done(null, user);
        } catch (err) {
          done(err);
        }
      }
    )
  );
}

if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
  passport.use(
    new GitHubStrategy(
      {
        clientID: process.env.GITHUB_CLIENT_ID,
        clientSecret: process.env.GITHUB_CLIENT_SECRET,
        callbackURL: `${process.env.CLIENT_URL}/auth/github/callback`,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          let user = await User.findOne({
            provider: "github",
            providerId: profile.id,
          });
          if (!user) {
            user = await User.create({
              provider: "github",
              providerId: profile.id,
              displayName: profile.displayName || profile.username,
              email:
                (profile.emails &&
                  profile.emails[0] &&
                  profile.emails[0].value) ||
                undefined,
              photo:
                (profile.photos &&
                  profile.photos[0] &&
                  profile.photos[0].value) ||
                undefined,
            });
          }
          done(null, user);
        } catch (err) {
          done(err);
        }
      }
    )
  );
}

// Facebook setup would be similar (use process.env.FACEBOOK... and passport-facebook)
