const express = require("express");
const { getPosts } = require("../services/externalApiService");
const catchAsync = require("../utils/catchAsync");

const router = express.Router();

router.get(
  "/posts",
  catchAsync(async (req, res) => {
    const { userId } = req.query;

    const posts = await getPosts(userId);

    res.status(200).json({
      status: "success",
      results: posts.length,
      data: posts
    });
  })
);

module.exports = router;