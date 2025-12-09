// server/configs/cloudinary.js

import { v2 as cloudinary } from 'cloudinary';
import 'dotenv/config'; // Impor dotenv/config hanya jika Anda mengujinya secara lokal

// Konfigurasi Cloudinary
cloudinary.config({
  // Kunci diambil dari variabel lingkungan (harus diatur di Vercel!)
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true, // Wajib menggunakan protokol HTTPS
});

// Ekspor objek cloudinary yang sudah dikonfigurasi
export default cloudinary;