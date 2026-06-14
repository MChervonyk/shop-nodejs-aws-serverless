import { S3Event } from 'aws-lambda';
import { S3Client, GetObjectCommand, CopyObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';
import { Readable } from 'stream';
import csv from 'csv-parser';

const BUCKET = process.env.BUCKET!;
const SQS_URL = process.env.SQS_URL!;

const s3Client = new S3Client({});
const sqsClient = new SQSClient({});

export const handler = async (event: S3Event): Promise<void> => {
  console.log('importFileParser event:', JSON.stringify(event));

  for (const record of event.Records) {
    const key = record.s3.object.key;

    console.log(`Processing file: ${key}`);

    const getCommand = new GetObjectCommand({
      Bucket: BUCKET,
      Key: key,
    });

    const response = await s3Client.send(getCommand);
    const stream = response.Body as Readable;

    await new Promise<void>((resolve, reject) => {
      const records: Record<string, string>[] = [];

      stream
        .pipe(csv())
        .on('data', (data: Record<string, string>) => {
          records.push(data);
        })
        .on('error', (error: Error) => {
          console.error('Error parsing CSV:', error);
          reject(error);
        })
        .on('end', async () => {
          console.log(`Parsed ${records.length} records from: ${key}`);

          // Send each record to SQS
          for (const item of records) {
            await sqsClient.send(new SendMessageCommand({
              QueueUrl: SQS_URL,
              MessageBody: JSON.stringify(item),
            }));
          }

          console.log(`Sent ${records.length} messages to SQS`);

          // Move file from uploaded/ to parsed/
          const newKey = key.replace('uploaded/', 'parsed/');

          await s3Client.send(new CopyObjectCommand({
            Bucket: BUCKET,
            CopySource: `${BUCKET}/${key}`,
            Key: newKey,
          }));

          console.log(`Copied to: ${newKey}`);

          await s3Client.send(new DeleteObjectCommand({
            Bucket: BUCKET,
            Key: key,
          }));

          console.log(`Deleted original: ${key}`);

          resolve();
        });
    });
  }
};
