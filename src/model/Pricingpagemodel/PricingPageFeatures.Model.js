const mongoose = require("mongoose");

const featureSchema = new mongoose.Schema(
  {
    featureName: {
      type: String,
      required: [true, "Feature name is required"],
      trim: true,
    },
    standardValue: {
      type: String,
      trim: true,
      default: "",
    },
    standardIncluded: {
      type: Boolean,
      default: false,
    },
    proValue: {
      type: String,
      trim: true,
      default: "",
    },
    proIncluded: {
      type: Boolean,
      default: false,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  { _id: true }
);

const pricingPageFeaturesSchema = new mongoose.Schema(
  {
    featureColumnTitle: {
      type: String,
      required: [true, "Feature column title is required"],
      trim: true,
    },
    standardPlanTitle: {
      type: String,
      required: [true, "Standard plan title is required"],
      trim: true,
    },
    proPlanTitle: {
      type: String,
      required: [true, "Pro plan title is required"],
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    features: {
      type: [featureSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const PricingPageFeatures = mongoose.model("PricingPageFeatures", pricingPageFeaturesSchema);

module.exports = PricingPageFeatures;
