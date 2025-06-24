import NodeGeocoder from "node-geocoder";
import dotenv from "dotenv";

//Uncomment this when you want to run and debug the script independently for loading the env variables
dotenv.config({ path: "./config/config.env" });

console.log("Current Directory: ", process.cwd());
console.log(
  `This is from geocoder.js file --> \nGeocoder Provider: ${process.env.GEOCODER_PROVIDER} \nGEOCODER_API_KEY: ${process.env.GEOCODER_API_KEY}`,
);

const options = {
  provider: process.env.GEOCODER_PROVIDER,
  apiKey: process.env.GEOCODER_API_KEY, // for Mapquest, OpenCage, APlace, Google Premier
  httpAdapter: "https", // Default
  formatter: null, // 'gpx', 'string', ...
};

const geoCoder = NodeGeocoder(options);

export default geoCoder;

//Test the env variable and geocoding by uncommenting this code block.
// const res = await geocoder.geocode("29 champs elysée paris");
// console.log("Geocoding Result --> \n ", res);
