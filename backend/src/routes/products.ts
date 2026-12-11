import { Router } from "express";
import {
  addProduct,
  getProducts,
  getProductHistory,
  deleteProduct,
} from "../controllers/productController";

const router = Router();

router.get("/", getProducts);
router.post("/", addProduct);
router.get("/:id/history", getProductHistory);
router.delete("/:id", deleteProduct);

export default router;
