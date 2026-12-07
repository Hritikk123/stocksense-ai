
const catchAsync = require("../utils/catchAsync");

const {
  getPriceAlerts,
  createPriceAlert,
  updatePriceAlert,
  deletePriceAlert,
} = require("../services/priceAlertService");

exports.getPriceAlerts = catchAsync(async (req, res) => {
  const alerts = await getPriceAlerts(req.user._id);

  res.status(200).json({
    status: "success",
    results: alerts.length,
    data: {
      alerts,
    },
  });
});

exports.createPriceAlert = catchAsync(async (req, res) => {
  const alert = await createPriceAlert(
    req.user._id,
    req.body
  );

  res.status(201).json({
    status: "success",
    data: {
      alert,
    },
  });
});

exports.updatePriceAlert = catchAsync(async (req, res) => {
  const alert = await updatePriceAlert(
    req.user._id,
    req.params.alertId,
    req.body
  );

  res.status(200).json({
    status: "success",
    data: {
      alert,
    },
  });
});

exports.deletePriceAlert = catchAsync(async (req, res) => {
  await deletePriceAlert(
    req.user._id,
    req.params.alertId
  );

  res.status(200).json({
    status: "success",
    message: "Price alert deleted successfully.",
  });
});
