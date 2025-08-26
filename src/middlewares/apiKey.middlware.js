import { isValidApikey } from "../utils/key-store.js";

// Validation of the API key and sending corresponding response
export const apiKeyMiddleware = (req,res,next) => {
    const apiKey = req.headers['x-api-key']; // Extract API key from the request headers
    if (!apiKey) {
        return res.status(401).json({
            success: false,
            error: "API key is missing.",
            message: "Please provide a valid API key."
        });
    }

    if (!isValidApikey(apiKey)) {
        return res.status(403).json({
            success: false,
            error: "Invalid API key. ",
            message: "Access denied."
        })
    }
    next();
}