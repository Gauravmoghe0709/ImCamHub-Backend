const mongoose = require("mongoose");

const pricingPageHeadingSchema = new mongoose.Schema(
  {
    eyebrowText: {
      type: String,
      trim: true,
      default: "",
    },
    heading: {
      type: String,
      required: [true, "Heading is required"],
      trim: true,
    },
    highlightedText: {
      type: String,
      trim: true,
      default: "",
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const PricingPageHeading = mongoose.model("PricingPageHeading", pricingPageHeadingSchema);

module.exports = PricingPageHeading;
