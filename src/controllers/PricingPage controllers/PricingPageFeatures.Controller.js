const { isValidObjectId } = require("mongoose");
const PricingPageFeatures = require("../../model/Pricingpagemodel/PricingPageFeatures.Model");

const normalizeText = (value) => (typeof value === "string" ? value.trim() : value);

const sanitizeFeatures = (record) => {
  if (!record) return null;

  return {
    _id: record._id,
    featureColumnTitle: record.featureColumnTitle || "",
    standardPlanTitle: record.standardPlanTitle || "",
    proPlanTitle: record.proPlanTitle || "",
    isActive: record.isActive,
    features: (record.features || []).map((feature) => ({
      _id: feature._id,
      featureName: feature.featureName || "",
      standardValue: feature.standardValue || "",
      standardIncluded: feature.standardIncluded,
      proValue: feature.proValue || "",
      proIncluded: feature.proIncluded,
      displayOrder: feature.displayOrder,
    })),
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
};

const validateRequiredFields = (payload, fields) => {
  for (const field of fields) {
    if (payload[field] === undefined || payload[field] === null || !String(payload[field]).trim()) {
      return field;
    }
  }

  return null;
};


async function createPricingPageFeatures(req, res) {
  try {
    const requiredFields = ["featureColumnTitle", "standardPlanTitle", "proPlanTitle"];

    const missingField = validateRequiredFields(req.body, requiredFields);

    if (missingField) {
      return res.status(400).json({
        success: false,
        message: `${missingField} is required`,
      });
    }

    // Check if a features section already exists (singleton pattern)
    const existingFeatures = await PricingPageFeatures.findOne();

    if (existingFeatures) {
      return res.status(409).json({
        success: false,
        message: "Pricing Page Features section already exists. Please update the existing record instead of creating a new one.",
        data: sanitizeFeatures(existingFeatures),
      });
    }

    const features = await PricingPageFeatures.create({
      featureColumnTitle: normalizeText(req.body.featureColumnTitle),
      standardPlanTitle: normalizeText(req.body.standardPlanTitle),
      proPlanTitle: normalizeText(req.body.proPlanTitle),
      isActive: req.body.isActive !== undefined ? req.body.isActive : true,
      features: [],
    });

    return res.status(201).json({
      success: true,
      message: "Pricing Page Features section created successfully",
      data: sanitizeFeatures(features),
    });
  } catch (error) {
    console.error("Error creating Pricing Page Features:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: error.message,
    });
  }
}

/**
 * Get Pricing Page Features Section (Admin)
 * @route GET /api/admin/pricing-page/features
 * @access Admin (Protected)
 */
async function getPricingPageFeatures(req, res) {
  try {
    const features = await PricingPageFeatures.findOne().sort({ createdAt: -1 });

    if (!features) {
      return res.status(404).json({
        success: false,
        message: "Pricing Page Features section not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Pricing Page Features section fetched successfully",
      data: sanitizeFeatures(features),
    });
  } catch (error) {
    console.error("Error fetching Pricing Page Features:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: error.message,
    });
  }
}

/**
 * Update Pricing Page Features Section (Table Headings Only)
 * @route PUT /api/admin/pricing-page/features
 * @access Admin (Protected)
 */
async function updatePricingPageFeatures(req, res) {
  try {
    const existingFeatures = await PricingPageFeatures.findOne();

    if (!existingFeatures) {
      return res.status(404).json({
        success: false,
        message: "Pricing Page Features section not found. Please create one first.",
      });
    }

    const updatePayload = {};

    // Update table heading fields if provided
    const headingFields = ["featureColumnTitle", "standardPlanTitle", "proPlanTitle"];

    headingFields.forEach((field) => {
      if (req.body[field] !== undefined && req.body[field] !== null) {
        updatePayload[field] = normalizeText(req.body[field]);
      }
    });

    // Update active status if provided
    if (req.body.isActive !== undefined && req.body.isActive !== null) {
      updatePayload.isActive = req.body.isActive;
    }

    // Note: Do NOT update or overwrite features array here

    const updatedFeatures = await PricingPageFeatures.findByIdAndUpdate(
      existingFeatures._id,
      updatePayload,
      {
        new: true,
        runValidators: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Pricing Page Features section updated successfully",
      data: sanitizeFeatures(updatedFeatures),
    });
  } catch (error) {
    console.error("Error updating Pricing Page Features:", error);

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors)
        .map((err) => err.message)
        .join(", ");
      return res.status(400).json({
        success: false,
        message: messages,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: error.message,
    });
  }
}

/**
 * Add Individual Feature
 * @route POST /api/admin/pricing-page/features/items
 * @access Admin (Protected)
 */
async function addFeatures(req, res) {
  try {
    const { featureName } = req.body;

    if (!featureName || !String(featureName).trim()) {
      return res.status(400).json({
        success: false,
        message: "Feature name is required",
      });
    }

    const featuresSection = await PricingPageFeatures.findOne();

    if (!featuresSection) {
      return res.status(404).json({
        success: false,
        message: "Pricing Page Features section not found. Please create one first.",
      });
    }

    const newFeature = {
      featureName: normalizeText(req.body.featureName),
      standardValue: normalizeText(req.body.standardValue) || "",
      standardIncluded: req.body.standardIncluded || false,
      proValue: normalizeText(req.body.proValue) || "",
      proIncluded: req.body.proIncluded || false,
      displayOrder: req.body.displayOrder || 0,
    };

    featuresSection.features.push(newFeature);
    await featuresSection.save();

    return res.status(201).json({
      success: true,
      message: "Feature added successfully",
      data: sanitizeFeatures(featuresSection),
    });
  } catch (error) {
    console.error("Error adding feature:", error);

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors)
        .map((err) => err.message)
        .join(", ");
      return res.status(400).json({
        success: false,
        message: messages,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: error.message,
    });
  }
}

/**
 * Update Individual Feature
 * @route PATCH /api/admin/pricing-page/features/items/:featureId
 * @access Admin (Protected)
 */
async function updateFeature(req, res) {
  try {
    const { featureId } = req.params;

    if (!isValidObjectId(featureId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid feature ID",
      });
    }

    const featuresSection = await PricingPageFeatures.findOne();

    if (!featuresSection) {
      return res.status(404).json({
        success: false,
        message: "Pricing Page Features section not found",
      });
    }

    const feature = featuresSection.features.id(featureId);

    if (!feature) {
      return res.status(404).json({
        success: false,
        message: "Feature not found",
      });
    }

    // Update allowed fields
    const allowedFields = ["featureName", "standardValue", "standardIncluded", "proValue", "proIncluded", "displayOrder"];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined && req.body[field] !== null) {
        if (field.includes("Value")) {
          feature[field] = normalizeText(req.body[field]);
        } else {
          feature[field] = req.body[field];
        }
      }
    });

    await featuresSection.save();

    return res.status(200).json({
      success: true,
      message: "Feature updated successfully",
      data: sanitizeFeatures(featuresSection),
    });
  } catch (error) {
    console.error("Error updating feature:", error);

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors)
        .map((err) => err.message)
        .join(", ");
      return res.status(400).json({
        success: false,
        message: messages,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: error.message,
    });
  }
}

/**
 * Delete Individual Feature
 * @route DELETE /api/admin/pricing-page/features/items/:featureId
 * @access Admin (Protected)
 */
async function deleteFeature(req, res) {
  try {
    const { featureId } = req.params;

    if (!isValidObjectId(featureId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid feature ID",
      });
    }

    const featuresSection = await PricingPageFeatures.findOne();

    if (!featuresSection) {
      return res.status(404).json({
        success: false,
        message: "Pricing Page Features section not found",
      });
    }

    const feature = featuresSection.features.id(featureId);

    if (!feature) {
      return res.status(404).json({
        success: false,
        message: "Feature not found",
      });
    }

    featuresSection.features.id(featureId).deleteOne();
    await featuresSection.save();

    return res.status(200).json({
      success: true,
      message: "Feature deleted successfully",
      data: sanitizeFeatures(featuresSection),
    });
  } catch (error) {
    console.error("Error deleting feature:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: error.message,
    });
  }
}

/**
 * Reorder Feature
 * @route PATCH /api/admin/pricing-page/features/items/:featureId/reorder
 * @access Admin (Protected)
 */
async function reorderFeature(req, res) {
  try {
    const { featureId } = req.params;
    const { displayOrder } = req.body;

    if (!isValidObjectId(featureId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid feature ID",
      });
    }

    if (displayOrder === undefined || displayOrder === null || typeof displayOrder !== "number") {
      return res.status(400).json({
        success: false,
        message: "Display order is required and must be a number",
      });
    }

    const featuresSection = await PricingPageFeatures.findOne();

    if (!featuresSection) {
      return res.status(404).json({
        success: false,
        message: "Pricing Page Features section not found",
      });
    }

    const feature = featuresSection.features.id(featureId);

    if (!feature) {
      return res.status(404).json({
        success: false,
        message: "Feature not found",
      });
    }

    feature.displayOrder = displayOrder;
    await featuresSection.save();

    // Sort features by displayOrder before returning
    const sortedFeatures = featuresSection.features.sort((a, b) => a.displayOrder - b.displayOrder);
    featuresSection.features = sortedFeatures;

    return res.status(200).json({
      success: true,
      message: "Feature reordered successfully",
      data: sanitizeFeatures(featuresSection),
    });
  } catch (error) {
    console.error("Error reordering feature:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: error.message,
    });
  }
}

/**
 * Get Public Pricing Page Features
 * @route GET /api/public/pricing-page/features
 * @access Public
 */
async function getPublicPricingPageFeatures(req, res) {
  try {
    const features = await PricingPageFeatures.findOne({ isActive: true });

    if (!features) {
      return res.status(404).json({
        success: false,
        message: "Pricing Page Features section not found",
      });
    }

    // Sort features by displayOrder
    const sortedData = {
      ...sanitizeFeatures(features),
      features: features.features.sort((a, b) => a.displayOrder - b.displayOrder).map((feature) => ({
        _id: feature._id,
        featureName: feature.featureName || "",
        standardValue: feature.standardValue || "",
        standardIncluded: feature.standardIncluded,
        proValue: feature.proValue || "",
        proIncluded: feature.proIncluded,
        displayOrder: feature.displayOrder,
      })),
    };

    return res.status(200).json({
      success: true,
      message: "Pricing Page Features fetched successfully",
      data: sortedData,
    });
  } catch (error) {
    console.error("Error fetching public Pricing Page Features:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: error.message,
    });
  }
}

module.exports = {
  createPricingPageFeatures,
  getPricingPageFeatures,
  updatePricingPageFeatures,
  addFeatures,
  updateFeature,
  deleteFeature,
  reorderFeature,
  getPublicPricingPageFeatures,
};
