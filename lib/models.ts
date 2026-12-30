import { Model, Schema, model, models, SchemaDefinition } from "mongoose";

const make = (name: string, def: SchemaDefinition) =>
  (models[name] as Model<any>) || model<any>(name, new Schema(def, { timestamps: true }));

export const Product = make("Product", {
  title: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  oldPrice: Number,
  image: String,
  category: String,
  label: String,
  sizes: String,
  description: String,
});

export const Department = make("Department", { title: String, image: String, link: String });

export const Content = make("Content", {
  heroTitle: String,
  heroText: String,
  heroImage: String,
  phone: String,
  address: String,
});

export const Order = make("Order", {
  orderNo: String,
  name: String,
  phone: String,
  district: String,
  thana: String,
  address: String,
  items: [{ title: String, size: String, price: Number, qty: Number, productId: String }],
  delivery: Number,
  source: String,
  customer: String,
  status: { type: String, default: "Pending" },
});

export const Counter = make("Counter", { _id: String, seq: Number });

export const resources: Record<string, Model<any>> = {
  products: Product,
  departments: Department,
  content: Content,
};
