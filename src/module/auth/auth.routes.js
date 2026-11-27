import { Router } from "express";
import * as authController from "./auth.controller.js";
import { authenticated } from "../../common/middleware/auth.middleware.js";

const router = Router();


router.post("/signup", authController.signup);
router.post("/login", authController.login);
router.post("/refresh", authController.refresh);


router.get("/me", authenticated, authController.getMe);

export default router;