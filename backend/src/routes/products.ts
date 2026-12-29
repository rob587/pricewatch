import { Router } from "express";
import {
  getProductStats,
  addProduct,
  getProducts,
  getProductHistory,
  deleteProduct,
  refreshOne,
  getProductVerdict,
} from "../controllers/productController";

const router = Router();

router.get("/", getProducts);
router.get("/:id/stats", getProductStats);
router.post("/", addProduct);
router.post("/:id/refresh", refreshOne);
router.get("/:id/history", getProductHistory);
router.delete("/:id", deleteProduct);
router.get("/:id/verdict", getProductVerdict);

export default router;
