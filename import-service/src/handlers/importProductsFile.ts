import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const BUCKET = process.env.BUCKET!;
const s3Client = new S3Client({});

const defaultHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': '*',
  'Access-Control-Allow-Headers': '*',
};

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  console.log('importProductsFile event:', JSON.stringify(event));

  try {
    const fileName = event.queryStringParameters?.name;

    if (!fileName) {
      return {
        statusCode: 400,
        headers: defaultHeaders,
        body: JSON.stringify({ message: 'File name is required. Provide "name" query parameter.' }),
      };
    }

    const command = new PutObjectCommand({
      Bucket: BUCKET,
      Key: `uploaded/${fileName}`,
      ContentType: 'text/csv',
    });

    const signedUrl = await getSignedUrl(s3Client, command, { expiresIn: 60 });

    console.log('Generated signed URL for:', `uploaded/${fileName}`);

    return {
      statusCode: 200,
      headers: defaultHeaders,
      body: signedUrl,
    };
  } catch (error) {
    console.error('Error:', error);
    return {
      statusCode: 500,
      headers: defaultHeaders,
      body: JSON.stringify({ message: (error as Error).message || 'Internal server error' }),
    };
  }
};
