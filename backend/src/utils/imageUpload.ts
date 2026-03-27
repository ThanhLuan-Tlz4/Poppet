import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || "djyqa0ibv",
  api_key: process.env.CLOUDINARY_API_KEY || "314673798289813",
  api_secret: process.env.CLOUDINARY_API_SECRET || "EQndMv8o3svbzoU7vjzAqsgl148",
});

export async function uploadMedia(
  file: Buffer,
  fileName: string,
  folder: string = "items"
): Promise<string> {

  return new Promise((resolve, reject) => {

    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "auto",
        public_id: `${Date.now()}-${fileName}`,
      },
      (error, result) => {

        if (error) {
          reject(error);
          return;
        }

        resolve(result?.secure_url || "");

      }
    );

    stream.end(file);

  });

}