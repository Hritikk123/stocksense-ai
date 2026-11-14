const express = require("express");  //import express

const app = express();     // Create an Express application

const PORT = 3000;    //Define the port

// Basic API route
app.get("/", (req, res) => {               //Create an API route
  res.send("Welcome to StockSense AI Backend successfully!");
});

// Start server
app.listen(PORT, () => {                      //This starts our Express server.
  console.log(`Server running on port ${PORT}`);
});