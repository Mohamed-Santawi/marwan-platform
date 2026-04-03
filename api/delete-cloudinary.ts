import type { VercelRequest, VercelResponse } from '@vercel/node';
import crypto from 'crypto';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { publicId } = req.body;

  if (!publicId || typeof publicId !== 'string' || publicId.trim() === '') {
    return res.status(400).json({ error: 'publicId is required in the request body.' });
  }

  const cloudName = process.env.VITE_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return res.status(500).json({ error: 'Server is missing Cloudinary configuration.' });
  }

  // Cloudinary signature timestamp
  const timestamp = Math.floor(Date.now() / 1000).toString();

  // Create signature according to Cloudinary spec:
  // params must be alphabetic. public_id, then timestamp.
  const stringToSign = `public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash('sha1').update(stringToSign).digest('hex');

  try {
    const formData = new URLSearchParams();
    formData.append('public_id', publicId);
    formData.append('api_key', apiKey);
    formData.append('timestamp', timestamp);
    formData.append('signature', signature);

    // Call Cloudinary destroy endpoint
    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/video/destroy`, {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();

    if (!response.ok || (data.result !== 'ok' && data.result !== 'not found')) {
      console.error('Cloudinary deletion failed:', data);
      return res.status(500).json({ 
        error: 'Cloudinary deletion failed.', 
        details: data 
      });
    }

    return res.status(200).json({ success: true, result: data.result });
  } catch (error: any) {
    console.error('Error hitting Cloudinary API:', error);
    return res.status(500).json({ error: 'Internal server error processing deletion', details: error.message });
  }
}
