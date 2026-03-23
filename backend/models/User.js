import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  address: {
    type: String,
    required: true,
    unique: true,
    index: true,
    lowercase: true,
  },
  isPro: {
    type: Boolean,
    default: false,
  },
  paymentDetails: [
    {
      orderId: String,
      paymentId: String,
      signature: String,
      amount: Number,
      date: { type: Date, default: Date.now },
    },
  ],
}, { timestamps: true });

export default mongoose.model("User", UserSchema);
