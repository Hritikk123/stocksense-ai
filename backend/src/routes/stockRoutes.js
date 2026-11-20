const express = require("express");
const Stock = require("../models/Stock");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");

const router = express.Router();

// GET all stocks with optional search
router.get(
  "/",
  catchAsync(async (req, res) => {
    const { search } = req.query;

    let query = {};

    // Optional search by stock symbol
    if (search) {
      query.symbol = {
        $regex: search,
        $options: "i"
      };
    }

    const stocks = await Stock.find(query);

    res.status(200).json({
      status: "success",
      results: stocks.length,
      data: {
        stocks
      }
    });
  })
);

// GET stock by symbol
router.get(
  "/:symbol",
  catchAsync(async (req, res, next) => {
    const stock = await Stock.findOne({
      symbol: req.params.symbol.toUpperCase()
    });

    if (!stock) {
      return next(new AppError("Stock not found", 404));
    }

    res.status(200).json({
      status: "success",
      data: {
        stock
      }
    });
  })
);

// POST - Create a new stock
router.post(
  "/",
  catchAsync(async (req, res, next) => {
    const { symbol, companyName, price } = req.body;

    // Basic validation
    if (
      !symbol ||
      typeof symbol !== "string" ||
      !companyName ||
      typeof companyName !== "string" ||
      typeof price !== "number" ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      return next(
        new AppError("Please provide valid stock details", 400)
      );
    }

    const normalizedSymbol = symbol.trim().toUpperCase();

    // Check whether the stock already exists
    const existingStock = await Stock.findOne({
      symbol: normalizedSymbol
    });

    if (existingStock) {
      return next(new AppError("Stock already exists", 409));
    }

    // Create and save stock in MongoDB
    const newStock = await Stock.create({
      ...req.body,
      symbol: normalizedSymbol
    });

    res.status(201).json({
      status: "success",
      message: "Stock added successfully",
      data: {
        stock: newStock
      }
    });
  })
);

// PUT - Replace/update an existing stock
router.put(
  "/:symbol",
  catchAsync(async (req, res, next) => {
    const { companyName, price } = req.body;

    // Basic validation
    if (
      !companyName ||
      typeof companyName !== "string" ||
      !companyName.trim() ||
      typeof price !== "number" ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      return next(
        new AppError("Please provide valid companyName and price", 400)
      );
    }

    const stock = await Stock.findOneAndUpdate(
      {
        symbol: req.params.symbol.toUpperCase()
      },
      {
        companyName: companyName.trim(),
        price,
        currency: req.body.currency,
        sector: req.body.sector
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!stock) {
      return next(new AppError("Stock not found", 404));
    }

    res.status(200).json({
      status: "success",
      message: "Stock updated successfully",
      data: {
        stock
      }
    });
  })
);

// PATCH - Partially update an existing stock
router.patch(
  "/:symbol",
  catchAsync(async (req, res, next) => {
    const { companyName, price, currency, sector } = req.body;

    // Ensure at least one field is provided
    if (
      companyName === undefined &&
      price === undefined &&
      currency === undefined &&
      sector === undefined
    ) {
      return next(
        new AppError("Please provide at least one field to update", 400)
      );
    }

    // Validate companyName if provided
    if (
      companyName !== undefined &&
      (typeof companyName !== "string" || !companyName.trim())
    ) {
      return next(
        new AppError("Please provide a valid companyName", 400)
      );
    }

    // Validate price if provided
    if (
      price !== undefined &&
      (typeof price !== "number" ||
        !Number.isFinite(price) ||
        price <= 0)
    ) {
      return next(
        new AppError("Price must be a positive number", 400)
      );
    }

    // Validate currency if provided
    if (
      currency !== undefined &&
      (typeof currency !== "string" || !currency.trim())
    ) {
      return next(
        new AppError("Please provide a valid currency", 400)
      );
    }

    // Validate sector if provided
    if (
      sector !== undefined &&
      (typeof sector !== "string" || !sector.trim())
    ) {
      return next(
        new AppError("Please provide a valid sector", 400)
      );
    }

    // Build the update object with only provided fields
    const updateData = {};

    if (companyName !== undefined) {
      updateData.companyName = companyName.trim();
    }

    if (price !== undefined) {
      updateData.price = price;
    }

    if (currency !== undefined) {
      updateData.currency = currency.trim();
    }

    if (sector !== undefined) {
      updateData.sector = sector.trim();
    }

    const stock = await Stock.findOneAndUpdate(
      {
        symbol: req.params.symbol.toUpperCase()
      },
      updateData,
      {
        new: true,
        runValidators: true
      }
    );

    if (!stock) {
      return next(new AppError("Stock not found", 404));
    }

    res.status(200).json({
      status: "success",
      message: "Stock updated successfully",
      data: {
        stock
      }
    });
  })
);

// DELETE - Delete an existing stock
router.delete(
  "/:symbol",
  catchAsync(async (req, res, next) => {
    const deletedStock = await Stock.findOneAndDelete({
      symbol: req.params.symbol.toUpperCase()
    });

    if (!deletedStock) {
      return next(new AppError("Stock not found", 404));
    }

    res.status(200).json({
      status: "success",
      message: "Stock deleted successfully",
      data: {
        stock: deletedStock
      }
    });
  })
);

module.exports = router;