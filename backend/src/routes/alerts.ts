import { Router } from "express";
import {
  createAlert,
  getAlerts,
  deleteAlert,
} from "../controllers/alertController";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.get("/", getAlerts);
router.post("/", createAlert);
router.delete("/:id", deleteAlert);

export default router;
