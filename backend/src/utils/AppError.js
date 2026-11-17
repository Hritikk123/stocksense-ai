class AppError extends Error {
  constructor(message, statusCode) {
    super(message);

    this.statusCode = statusCode;
    this.status = "error";

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;

//What is a class?

// A class is a blueprint for creating objects.

// Here, AppError is a custom class that creates application errors.
// class AppError extends Error


// This means AppError inherits from JavaScript's built-in Error class.
// constructor(message, statusCode)


// The constructor receives the error message and HTTP status code.
// super(message);


// Calls the parent Error constructor and sets the error message.
// this.statusCode = statusCode;


// Stores the HTTP status code.
// this.status = "error";


// Adds a consistent error status.
// Error.captureStackTrace(this, this.constructor);


// Captures a useful stack trace for debugging in supported Node.js environments.