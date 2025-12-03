// middlewares/uploadImages.js
import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';

mongoose.connect("mongodb://localhost:27017/food_recipe");

const conn = mongoose.connection;

conn.once("open", async () => {
    console.log("MongoDB connected");

    const bucket = new mongoose.mongo.GridFSBucket(conn.db, { bucketName: "fs" });

    const folder = "C:/Users/DELL/Documents/university_docs/web_dev/data_set/food_data/Food Images/Food Images";

    const files = fs.readdirSync(folder);
    console.log(`Found ${files.length} files.`);

    for (const file of files) {
        const filepath = path.join(folder, file);
        const uploadStream = bucket.openUploadStream(file);
        fs.createReadStream(filepath).pipe(uploadStream);
        uploadStream.on("finish", () => {
            console.log(`Uploaded: ${file}`);
        });
        // Chờ xíu để tránh mở quá nhiều file cùng lúc
        await new Promise(resolve => setTimeout(resolve, 10));
    }
});
