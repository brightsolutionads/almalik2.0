import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({
    name:{type:String, required: true},
    sectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Section', required: true },
})

export default mongoose.model("Category", categorySchema);
