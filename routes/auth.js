const express = require("express");
const {
  register,
  login,
  AuthController,
} = require("../controllers/authControllers");
const { requireAdmin } = require("../middleware/auth");
const router = express.Router();

router.post("/register", requireAdmin, register);
router.post("/login", login);
router.get("/get-all-users", requireAdmin, AuthController.getAllUser);

// for update user permission
router.patch(
  "/update-user-permission/:id",
  requireAdmin,
  AuthController.updateUserPermission
);

// for update user password
router.patch("/update-user-password/:id", requireAdmin, AuthController.updateUserPassword);

// for update user information
router.patch("/update-user-info/:id", requireAdmin, AuthController.updateUserInfo);

// for delete user
router.delete("/delete-user/:id", requireAdmin, AuthController.deleteUser);

module.exports = router;
