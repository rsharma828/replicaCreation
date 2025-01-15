import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

const s3Client = new S3Client({
  region: 'ap-southeast-2', // Hardcode the region to ensure consistency
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  },
  requestHandler: {
    // Increase the timeout settings
    connectionTimeout: 300000, // 5 minutes
    socketTimeout: 300000, // 5 minutes
  },
});

export async function POST(request: Request) {
  try {
    console.log('Started processing upload request');
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      console.log('No file provided');
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    console.log('File received:', file.name);

    // Generate unique filename
    const fileExtension = file.name.split('.').pop();
    const fileName = `${uuidv4()}.${fileExtension}`;
    console.log('Generated unique filename:', fileName);
    
    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer());
    console.log('Converted file to buffer');

    // Upload without ACL
    const command = new PutObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET || '',
      Key: fileName,
      Body: buffer,
      ContentType: file.type,
      // Remove ACL setting
    });

    console.log('Uploading to S3...');
    await s3Client.send(command);
    console.log('Upload to S3 completed');

    // Create direct S3 URL
    const bucketName = process.env.AWS_S3_BUCKET || '';
    const region = 'ap-southeast-2';
    const directUrl = `https://${bucketName}.s3.${region}.amazonaws.com/${fileName}`;
    console.log('Generated direct S3 URL:', directUrl);

    // Also generate a signed URL as backup
    const getObjectCommand = new GetObjectCommand({
      Bucket: bucketName,
      Key: fileName,
    });

    console.log('Generating signed URL...');
    const signedUrl = await getSignedUrl(s3Client, getObjectCommand, { 
      expiresIn: 24 * 60 * 60 // 24 hours in seconds
    });
    console.log('Generated signed URL:', signedUrl);

    return NextResponse.json({ 
      success: true,
      url: directUrl,      // Direct S3 URL
      signedUrl: signedUrl, // Signed URL as backup
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // Expiration timestamp
    });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ 
      error: 'Upload failed', 
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
