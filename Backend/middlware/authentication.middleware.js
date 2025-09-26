const jwt = require("jsonwebtoken");
const userModel = require("../model/user.model");
require("dotenv").config(); // Ensure .env is loaded (note: use .config(), not /config)

exports.protectRoute = async function (req, res, next) {
  try {
    // Get the Authorization header
    const authHeader = req.headers.authorization; // Use headers (plural) for consistency
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Unauthorized user, please login first",
      });
    }

    // Extract the token
    const token = authHeader.split(" ")[1]; // Split on space and take the second part
    if (!token) {
      return res.status(401).json({
        message: "No token provided",
      });
    }

    // Verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded || !decoded.userId) {
      return res.status(401).json({
        message: "Invalid token",
      });
    }

    // Find the user by decoded userId
    const user = await userModel.findById(decoded.userId).select("-password");
    if (!user) {
      return res.status(404).json({
        message: "Could not find the user",
      });
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    console.error("Authentication Error:", error.message); // Log for debugging
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        message: `Authentication Error: ${error.message}`,
        type: error.name,
      });
    }
    return res.status(500).json({
      message: "Internal server error",
      type: error.name,
    });
  }
};
