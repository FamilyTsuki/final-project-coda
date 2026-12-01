import { Router } from 'express';
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleLikeProduct,
  getProductPriceHistory,
} from '../controllers/product.js';

const router = Router();

router.get('/', getProducts);
router.get('/:productID', getProduct);
router.post('/', createProduct);
router.put('/:productID', updateProduct);
router.delete('/:productID', deleteProduct);

router.post('/:productID/like', toggleLikeProduct);
router.get('/:productID/price-history', getProductPriceHistory);

export default router;