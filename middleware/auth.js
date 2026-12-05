const jwt = require("jsonwebtoken");

// Routes the public website uses without logging in.
const PUBLIC_ROUTES = [
  ["GET", "/"],
  ["POST", "/api/auth/login"],
  ["GET", "/api/rooms/allrooms"],
  ["POST", "/api/onlinebooking/add-onlinebookings"],
  ["POST", "/api/contacts/add-contacts"],
];

const isPublic = (req) =>
  req.method === "OPTIONS" ||
  PUBLIC_ROUTES.some(([method, path]) => req.method === method && req.path === path);

/** Checks the "Authorization: Bearer <token>" header and sets req.user. */
const verifyToken = (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ success: false, message: "Please log in" });
  }
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Session expired, please log in again" });
  }
};

/** Applied to all routes: public routes pass, everything else needs a valid token. */
const requireLoginExceptPublic = (req, res, next) => {
  // Emergency switch while the dashboard is being updated. Do not leave on.
  if (process.env.AUTH_DISABLED === "true") return next();
  if (isPublic(req)) return next();
  return verifyToken(req, res, next);
};

const isAdminUser = (user) =>
  Boolean(user && (user.isAdmin || ["super_admin", "admin"].includes(user.role)));

/** Only admins (isAdmin, or role super_admin/admin) may continue. */
const requireAdmin = (req, res, next) => {
  if (process.env.AUTH_DISABLED === "true") return next();
  if (!isAdminUser(req.user)) {
    return res.status(403).json({ success: false, message: "Admin access required" });
  }
  return next();
};

module.exports = { verifyToken, requireLoginExceptPublic, requireAdmin, isAdminUser };
