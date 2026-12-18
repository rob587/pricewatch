import { Router } from "express";
import {
  addProduct,
  getProducts,
  getProductHistory,
  deleteProduct,
  refreshOne,
} from "../controllers/productController";

const router = Router();

router.get("/", getProducts);
router.post("/", addProduct);
router.post("/:id/refresh", refreshOne);
router.get("/:id/history", getProductHistory);
router.delete("/:id", deleteProduct);

export default router;
