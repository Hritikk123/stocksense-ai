
const express = require("express");

const { protect } = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const {
  getPriceAlerts,
  createPriceAlert,
  updatePriceAlert,
  deletePriceAlert,
} = require("../controllers/priceAlertController");

const {
  createPriceAlertValidator,
  updatePriceAlertValidator,
  alertIdValidator,
} = require("../validators/priceAlertValidators");

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(getPriceAlerts)
  .post(
    createPriceAlertValidator,
    validateRequest,
    createPriceAlert
  );

router
  .route("/:alertId")
  .patch(
    updatePriceAlertValidator,
    validateRequest,
    updatePriceAlert
  )
  .delete(
    alertIdValidator,
    validateRequest,
    deletePriceAlert
  );

module.exports = router;
