import { Router } from "express";
import {
  addProduct,
  getProducts,
  getProductHistory,
  deleteProduct,
} from "../controllers/productController";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.get("/", getProducts);
router.post("/", addProduct);
router.get("/:id/history", getProductHistory);
router.delete("/:id", deleteProduct);

export default router;
