import mongoose from 'mongoose';
import { DB_NAME } from '../constants.js';

// Function to connect to the MongoDB database
const connectDB = async () => {
    try {
        // console.log(`${process.env.MONGODB_CLUSTER_URL}/${DB_NAME}?${process.env.QUERY_PARAMETERS}`);
        
        const connectionInstance = await mongoose.connect(`${process.env.MONGODB_CLUSTER_URL}/${DB_NAME}?${process.env.QUERY_PARAMETERS}`);
        console.log(`Connected to MongoDB database: ${DB_NAME} \nConnection Host: ${connectionInstance.connection.host}`);
    } catch (error) {
        console.error(`Error connecting to MongoDB: ${error.message}`);
        process.exit(1); // Exit the process with failure
    }
};

export default connectDB;