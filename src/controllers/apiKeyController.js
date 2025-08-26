import { generateApiKey } from "../utils/key-store.js"

// Get the generated Key as response from the server => /api/v1/test/generate-key
export const getApiKey = (req,res) => {
    const apiKey = generateApiKey();
    res.status(200).json({
        sucess: true,
        message: "API Key generated successfully",
        data: {
            apikey: apiKey,
        },
    })
}

// Get the access to the Protected Data => /api/v1/test//protected-data
export const getProtectedData = (req, res) => {
    res.status(200).json({
        success: true,
        message: "Access to protected data granted",
        data: {
            secret: "This is protected data only accessible with a valid API key."
        }
    });
}

// Get the access to the Protected Data => /api/v1/test//public-data
export const getPublicData = (req,res) => {
    res.status(200).json({
        success: true,
        message: "Access to public data granted",
        data: {
            info: "This is public data accessible without an API key."
        }
    });
}
