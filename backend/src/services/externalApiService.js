const AppError = require("../utils/AppError");

const getPosts = async (userId) => {
  try {
    const url = new URL(
      "https://jsonplaceholder.typicode.com/posts"
    );

    if (userId) {
      url.searchParams.set("userId", userId);
    }

    const response = await fetch(url);

    if (!response.ok) {
      throw new AppError("External API request failed", 502);
    }

    return await response.json();
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError(
      "Unable to communicate with external API",
      502
    );
  }
};

module.exports = {
  getPosts
};