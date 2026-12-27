import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(req: Request) {
  const file = (await req.formData()).get("file") as File;
  const data = Buffer.from(await file.arrayBuffer()).toString("base64");
  const res = await cloudinary.uploader.upload(`data:${file.type};base64,${data}`, { folder: "jutawala" });
  return Response.json({ url: res.secure_url });
}
