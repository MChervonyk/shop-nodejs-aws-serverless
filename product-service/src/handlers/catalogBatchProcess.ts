import { SQSEvent } from 'aws-lambda';
import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';
import { InMemoryProductService } from '../services/in-memory-product-service';

const SNS_TOPIC_ARN = process.env.SNS_TOPIC_ARN!;
const snsClient = new SNSClient({});
const productService = new InMemoryProductService();

export const handler = async (event: SQSEvent): Promise<void> => {
  console.log('catalogBatchProcess event:', JSON.stringify(event));

  const createdProducts: string[] = [];

  for (const record of event.Records) {
    try {
      const product = JSON.parse(record.body);

      console.log('Creating product:', JSON.stringify(product));

      const created = await productService.create({
        title: product.title,
        description: product.description,
        price: Number(product.price),
        logo: product.logo || '',
        count: Number(product.count) || 0,
      });

      console.log('Product created:', JSON.stringify(created));
      createdProducts.push(created.title || product.title);
    } catch (error) {
      console.error('Error processing record:', record.body, error);
    }
  }

  // Send SNS notification about created products
  if (createdProducts.length > 0) {
    const message = `The following products have been created:\n\n${createdProducts.map((title, i) => `${i + 1}. ${title}`).join('\n')}`;

    await snsClient.send(new PublishCommand({
      TopicArn: SNS_TOPIC_ARN,
      Subject: `New Products Created (${createdProducts.length})`,
      Message: message,
    }));

    console.log('SNS notification sent for products:', createdProducts);
  }
};
