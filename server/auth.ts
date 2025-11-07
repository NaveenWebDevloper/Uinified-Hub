import passport from "passport";
import session from "express-session";
import cookieParser from "cookie-parser";
import { Strategy as GoogleStrategy, Profile as GoogleProfile } from "passport-google-oauth20";
import { Strategy as LinkedInStrategy, Profile as LinkedInProfile } from "passport-linkedin-oauth2";
import type { Express } from "express";
import { getUserModel, connectMongoIfAvailable, UserDoc } from "./models";

export type OAuthProfile = {
  id: string;
  provider: "google" | "linkedin";
  displayName?: string;
  emails?: string[];
  photos?: string[];
};

const inMemoryUsers = new Map<string, UserDoc>();

function getSessionSecret() {
  return process.env.SESSION_SECRET || "dev-secret-change-me";
}

export async function configureAuth(app: Express) {
  // Sessions & cookies
  app.use(cookieParser());
  app.use(
    session({
      name: "mrem.sid",
      secret: getSessionSecret(),
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
      },
    }),
  );

  app.use(passport.initialize());
  app.use(passport.session());

  // Serialize minimal user id
  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: string, done) => {
    try {
      const User = getUserModel();
      if (User) {
        const user = await User.findById(id).lean();
        if (user) return done(null, user);
      }
      const mem = inMemoryUsers.get(id);
      return done(null, mem || null);
    } catch (e) {
      return done(e as any);
    }
  });

  await connectMongoIfAvailable();

  const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
  const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
  const LINKEDIN_CLIENT_ID = process.env.LINKEDIN_CLIENT_ID;
  const LINKEDIN_CLIENT_SECRET = process.env.LINKEDIN_CLIENT_SECRET;

  const baseUrl = process.env.PUBLIC_URL || "";

  const googleEnabled = Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET);
  const linkedinEnabled = Boolean(LINKEDIN_CLIENT_ID && LINKEDIN_CLIENT_SECRET);

  if (googleEnabled) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: GOOGLE_CLIENT_ID,
          clientSecret: GOOGLE_CLIENT_SECRET,
          callbackURL: `${baseUrl}/api/auth/google/callback`,
        },
        async (_accessToken, _refreshToken, profile: GoogleProfile, done) => {
          try {
            const User = getUserModel();
            const payload = {
              provider: "google" as const,
              providerId: profile.id,
              name: profile.displayName || "",
              email: profile.emails?.[0]?.value || "",
              avatar: profile.photos?.[0]?.value || "",
            };
            if (User) {
              let user = await User.findOne({ provider: "google", providerId: profile.id });
              if (!user) {
                user = await User.create(payload);
              } else {
                user.name = payload.name;
                user.email = payload.email;
                user.avatar = payload.avatar;
                await user.save();
              }
              return done(null, user);
            }
            // Fallback in-memory
            inMemoryUsers.set(payload.provider + ":" + payload.providerId, {
              _id: payload.provider + ":" + payload.providerId,
              ...payload,
            } as any);
            return done(null, { id: payload.provider + ":" + payload.providerId });
          } catch (e) {
            return done(e as any);
          }
        },
      ),
    );
  }

  if (linkedinEnabled) {
    passport.use(
      new LinkedInStrategy(
        {
          clientID: LINKEDIN_CLIENT_ID,
          clientSecret: LINKEDIN_CLIENT_SECRET,
          callbackURL: `${baseUrl}/api/auth/linkedin/callback`,
          scope: ["r_emailaddress", "r_liteprofile"],
        },
        async (_accessToken, _refreshToken, profile: LinkedInProfile, done) => {
          try {
            const User = getUserModel();
            const payload = {
              provider: "linkedin" as const,
              providerId: profile.id,
              name: profile.displayName || "",
              email: (profile.emails && profile.emails[0] && (profile.emails[0] as any).value) || "",
              avatar: profile.photos && profile.photos[0] && (profile.photos[0] as any).value ? (profile.photos[0] as any).value : "",
            };
            if (User) {
              let user = await User.findOne({ provider: "linkedin", providerId: profile.id });
              if (!user) {
                user = await User.create(payload);
              } else {
                user.name = payload.name;
                user.email = payload.email;
                user.avatar = payload.avatar;
                await user.save();
              }
              return done(null, user);
            }
            inMemoryUsers.set(payload.provider + ":" + payload.providerId, {
              _id: payload.provider + ":" + payload.providerId,
              ...payload,
            } as any);
            return done(null, { id: payload.provider + ":" + payload.providerId });
          } catch (e) {
            return done(e as any);
          }
        },
      ),
    );
  }

  // Auth routes
  if (googleEnabled) {
    app.get("/api/auth/google", passport.authenticate("google", { scope: ["profile", "email"] }));
    app.get(
      "/api/auth/google/callback",
      passport.authenticate("google", { failureRedirect: "/?auth=failed" }),
      (_req, res) => {
        res.redirect("/dashboard");
      },
    );
  } else {
    app.get("/api/auth/google", (_req, res) => {
      res.status(501).json({
        error: "Google OAuth not configured",
        requiredEnv: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
      });
    });
    app.get("/api/auth/google/callback", (_req, res) => res.redirect("/?auth=failed"));
  }

  if (linkedinEnabled) {
    app.get(
      "/api/auth/linkedin",
      passport.authenticate("linkedin", { state: true }),
    );
    app.get(
      "/api/auth/linkedin/callback",
      passport.authenticate("linkedin", { failureRedirect: "/?auth=failed" }),
      (_req, res) => {
        res.redirect("/dashboard");
      },
    );
  } else {
    app.get("/api/auth/linkedin", (_req, res) => {
      res.status(501).json({
        error: "LinkedIn OAuth not configured",
        requiredEnv: ["LINKEDIN_CLIENT_ID", "LINKEDIN_CLIENT_SECRET"],
      });
    });
    app.get("/api/auth/linkedin/callback", (_req, res) => res.redirect("/?auth=failed"));
  }

  app.get("/api/auth/user", (req, res) => {
    // @ts-ignore
    const user = req.user || null;
    res.json({ user });
  });

  app.post("/api/auth/logout", (req, res) => {
    req.logout?.(() => {
      req.session?.destroy(() => {
        res.clearCookie("mrem.sid");
        res.json({ ok: true });
      });
    });
  });
}
