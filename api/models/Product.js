import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  productName: { type: String, required: true },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  sectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Section' },
  brand: { type: String },
  model: { type: String },
  price: Number,
  quantity: Number,
  color: String,
  featured: {
    type: Boolean,
    default: false
  },
  description: String,
  additionalDetails: String,
  images: [String], // Image URLs
}, { timestamps: true });

productSchema.index({
  brand: 1,
  categoryId: 1,
  sectionId: 1,
});

export default mongoose.model("Product", productSchema);
