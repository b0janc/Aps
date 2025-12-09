// server/configs/cloudinary.js

import { v2 as cloudinary } from 'cloudinary';
import 'dotenv/config'; // Impor ini jika Anda menggunakan dotenv secara lokal

// Konfigurasi Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true, // Menggunakan protokol HTTPS
});

// Ekspor objek cloudinary yang sudah dikonfigurasi
export default cloudinary;

/*
  Penting: 
  Pastikan Anda telah menginstal package 'cloudinary' dan 'dotenv' (jika digunakan secara lokal).
  npm install cloudinary dotenv
*/