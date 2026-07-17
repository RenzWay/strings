/**
 * Mengompres gambar dari input file menjadi string Base64 dengan resolusi maksimal tertentu
 * @param file File gambar mentah dari input file
 * @param maxWidth Lebar maksimal gambar setelah dikompres
 * @param maxHeight Tinggi maksimal gambar setelah dikompres
 * @param quality Kualitas kompresi (0.1 sampai 1.0)
 */
export const compressImageToBase64 = (
  file: File,
  maxWidth: number = 150,
  maxHeight: number = 150,
  quality: number = 0.6
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;

      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        // Logika mempertahankan rasio gambar (aspect ratio) saat mengecilkan ukuran
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Gagal memuat Canvas Context 2D"));
          return;
        }

        // Gambar ulang di canvas dengan ukuran baru
        ctx.drawImage(img, 0, 0, width, height);

        // Convert canvas menjadi Base64 string dengan format webp (lebih ringan dari png/jpeg)
        const compressedBase64 = canvas.toDataURL("image/webp", quality);
        resolve(compressedBase64);
      };

      img.onerror = (err) => reject(err);
    };

    reader.onerror = (err) => reject(err);
  });
};