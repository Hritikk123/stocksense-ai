require("dotenv").config();
const mongoose = require("mongoose");

const testConnection = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log("CONNECTED SUCCESSFULLY!");
    console.log("MongoDB connection test passed.");

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.log("\n--- CONNECTION FAILED ---");
    console.log("Error:", error.name);
    console.log("Message:", error.message);

    console.log("\n--- SERVER DETAILS ---");

    if (error.reason?.servers) {
      for (const [address, server] of error.reason.servers) {
        console.log("\nServer:", address);
        console.log("Server type:", server.type);
        console.log("Server error:", server.error);
      }
    }

    process.exit(1);
  }
};

testConnection();