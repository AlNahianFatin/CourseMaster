// middleware to authenticate JWT tokens

const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Returns the current user for a request, or null if the token is missing/invalid.
// Role and ban status come from the database so changes apply immediately.
const findUser = async (header) => {
  if (!header) return null;
  const token = header.startsWith("Bearer ") ? header.split(" ")[1] : header;
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
  return User.findById(decoded.id).select("role isBanned");
};

const authMiddleware = async (req, res, next) => {
  const user = await findUser(req.headers.authorization);
  if (!user) return res.status(401).json({ message: "Not authorized" });
  if (user.isBanned) return res.status(403).json({ message: "Your account has been banned" });
  req.user = { id: String(user._id), role: user.role };
  next();
};

// Attaches req.user when a valid token is present, but never blocks the request
const optionalAuth = async (req, res, next) => {
  const user = await findUser(req.headers.authorization);
  if (user && !user.isBanned) req.user = { id: String(user._id), role: user.role };
  next();
};

module.exports = authMiddleware;
module.exports.optionalAuth = optionalAuth;
