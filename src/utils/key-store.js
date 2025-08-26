import crypto from "crypto";

const apikeys = new Set();

// * Generates a new API key and stores it.
export const generateApiKey = () => {
    const apiKey = crypto.randomBytes(16).toString('hex');
    apikeys.add(apiKey);
    return apiKey;
}

// * Validates if an API key exists in the store.
export const isValidApikey = (key) => {
    return apikeys.has(key);
}


