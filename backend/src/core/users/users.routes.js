import { Router } from "express";
import { requireAuth } from "../../shared/middlewares/requireAuth.js";
import * as usersControllers from "./users.controllers.js";

const router = Router();

router.get("/me", requireAuth, usersControllers.me);
router.patch("/me", requireAuth, usersControllers.updateProfile);
router.delete("/me", requireAuth, usersControllers.deleteAccount);
router.patch("/me/images", requireAuth, usersControllers.updateProfileImages);
router.patch("/me/current-space", requireAuth, usersControllers.setCurrentSpace);
router.get("/:slug/profile", usersControllers.getProfile);

export default router;
