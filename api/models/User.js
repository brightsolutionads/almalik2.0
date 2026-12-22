import mongoose from "mongoose";

const addressSchema = new mongoose.Schema({
  label:        { type: String, default: "Home" },
  fullName:     { type: String, required: true },
  phone:        { type: String, required: true }, // Inherited from user mobile number
  emirate:      { 
    type: String, 
    required: true, 
    enum: ['Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah'] 
  },
  area:         { type: String, required: true },
  buildingName: { type: String },
  flatNo:       { type: String },
  landmark:     { type: String },
  isDefault:    { type: Boolean, default: false },
}, { _id: true });

const userSchema = new mongoose.Schema({
  fullName:         { type: String, required: true, trim: true },
  email:            { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone:            { type: String, required: true, unique: true, trim: true }, // Format: +9715XXXXXXXX
  password:         { type: String, required: true },
  addresses:        [addressSchema],
  pushSubscription: { type: Object, default: null },
  isActive:         { type: Boolean, default: true },
  isDeleted:        { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model("User", userSchema);
