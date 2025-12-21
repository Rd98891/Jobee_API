import Router from "express"
import { getApiKey, getProtectedData, getPublicData } from "../controllers/apiKeyController.js";
import { apiKeyMiddleware } from "../middlewares/apiKey.middlware.js";

const router = Router();

router.route("/generate-key").get(getApiKey);
router.route("/protected-data").get(apiKeyMiddleware, getProtectedData);
router.route("/public-data").get(getPublicData);

export default router;