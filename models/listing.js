const mongoose = require("mongoose");
const Schema = mongoose.Schema;

// Schema for the image object
const imageSchema = new Schema({
  filename: { type: String, required: true },
  url: { type: String, required: true },
});

// Main listing schema
const listingSchema = new Schema({
  title: { type: String, required: true },
  description: String,
  image: String,
  price: Number,
  location: String,
  country: String,
reviews: [
  {
    type: Schema.Types.ObjectId,
    ref: "Review"
  }
]
});

// Prevent OverwriteModelError if model is already compiled
const Listing = mongoose.models.Listing || mongoose.model("Listing", listingSchema);

module.exports = Listing;
