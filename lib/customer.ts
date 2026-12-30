import { Model, Schema, model, models } from "mongoose";

const schema = new Schema(
  {
    name: String,
    phone: { type: String, unique: true },
    email: { type: String, unique: true },
    password: String,
    district: String,
    thana: String,
    address: String,
  },
  { timestamps: true }
);

export const Customer = (models.Customer as Model<any>) || model<any>("Customer", schema);
