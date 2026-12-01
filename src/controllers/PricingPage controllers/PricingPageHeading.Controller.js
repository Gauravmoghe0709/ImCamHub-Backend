const { isValidObjectId } = require("mongoose");
const PricingPageHeading = require("../../model/Pricingpagemodel/PricingPageHeading.Model");

const normalizeText = (value) => (typeof value === "string" ? value.trim() : value);

const sanitizeHeading = (record) => {
  if (!record) return null;

  return {
    _id: record._id,
    eyebrowText: record.eyebrowText || "",
    heading: record.heading || "",
    highlightedText: record.highlightedText || "",
    description: record.description || "",
    isActive: record.isActive,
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

/**
 * Create Pricing Page Heading
 * @route POST /api/admin/pricing-page/heading
 * @access Admin (Protected)
 */
async function createPricingPageHeading(req, res) {
  try {
    const requiredFields = ["heading", "description"];

    const missingField = validateRequiredFields(req.body, requiredFields);

    if (missingField) {
      return res.status(400).json({
        success: false,
        message: `${missingField} is required`,
      });
    }

    // Check if a heading already exists (singleton pattern)
    const existingHeading = await PricingPageHeading.findOne();

    if (existingHeading) {
      return res.status(409).json({
        success: false,
        message: "Pricing Page Heading already exists. Please update the existing record instead of creating a new one.",
        data: sanitizeHeading(existingHeading),
      });
    }

    const heading = await PricingPageHeading.create({
      eyebrowText: normalizeText(req.body.eyebrowText) || "",
      heading: normalizeText(req.body.heading),
      highlightedText: normalizeText(req.body.highlightedText) || "",
      description: normalizeText(req.body.description),
      isActive: req.body.isActive !== undefined ? req.body.isActive : true,
    });

    return res.status(201).json({
      success: true,
      message: "Pricing Page Heading created successfully",
      data: sanitizeHeading(heading),
    });
  } catch (error) {
    console.error("Error creating Pricing Page Heading:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: error.message,
    });
  }
}

/**
 * Get Pricing Page Heading (Admin)
 * @route GET /api/admin/pricing-page/heading
 * @access Admin (Protected)
 */
async function getPricingPageHeading(req, res) {
  try {
    const heading = await PricingPageHeading.findOne().sort({ createdAt: -1 });

    if (!heading) {
      return res.status(404).json({
        success: false,
        message: "Pricing Page Heading not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Pricing Page Heading fetched successfully",
      data: sanitizeHeading(heading),
    });
  } catch (error) {
    console.error("Error fetching Pricing Page Heading:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: error.message,
    });
  }
}

/**
 * Update Pricing Page Heading
 * @route PUT /api/admin/pricing-page/heading
 * @access Admin (Protected)
 */
async function updatePricingPageHeading(req, res) {
  try {
    const existingHeading = await PricingPageHeading.findOne();

    if (!existingHeading) {
      return res.status(404).json({
        success: false,
        message: "Pricing Page Heading not found. Please create one first.",
      });
    }

    const updatePayload = {};

    // Update fields if provided
    const textFields = ["eyebrowText", "heading", "highlightedText", "description"];

    textFields.forEach((field) => {
      if (req.body[field] !== undefined && req.body[field] !== null) {
        updatePayload[field] = normalizeText(req.body[field]);
      }
    });

    // Update boolean field if provided
    if (req.body.isActive !== undefined && req.body.isActive !== null) {
      updatePayload.isActive = req.body.isActive;
    }

    // Validate required fields
    const updated = { ...existingHeading.toObject(), ...updatePayload };
    if (!updated.heading || !updated.description) {
      return res.status(400).json({
        success: false,
        message: "Heading and description are required fields",
      });
    }

    const updatedHeading = await PricingPageHeading.findByIdAndUpdate(
      existingHeading._id,
      updatePayload,
      {
        new: true,
        runValidators: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: "Pricing Page Heading updated successfully",
      data: sanitizeHeading(updatedHeading),
    });
  } catch (error) {
    console.error("Error updating Pricing Page Heading:", error);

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
 * Get Public Pricing Page Heading
 * @route GET /api/public/pricing-page/heading
 * @access Public
 */
async function getPublicPricingPageHeading(req, res) {
  try {
    const heading = await PricingPageHeading.findOne({ isActive: true });

    if (!heading) {
      return res.status(404).json({
        success: false,
        message: "Pricing Page Heading not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Pricing Page Heading fetched successfully",
      data: sanitizeHeading(heading),
    });
  } catch (error) {
    console.error("Error fetching public Pricing Page Heading:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: error.message,
    });
  }
}

module.exports = {
  createPricingPageHeading,
  getPricingPageHeading,
  updatePricingPageHeading,
  getPublicPricingPageHeading,
};
