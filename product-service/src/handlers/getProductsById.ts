import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { InMemoryProductService } from '../services/in-memory-product-service';
import { successResponse, errorResponse } from '../utils/apiResponseBuilder';
import { winstonLogger } from '../utils/winstonLogger';

const productService = new InMemoryProductService();

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    winstonLogger.logRequest(`Incoming event: ${JSON.stringify(event)}`);

    const productId = event.pathParameters?.productId;

    if (!productId) {
      return successResponse({ message: 'Product ID is required' }, 400);
    }

    const product = await productService.getProductById(productId);

    winstonLogger.logRequest(`Received product with id ${productId}: ${JSON.stringify(product)}`);

    if (product) {
      return successResponse({ product });
    }

    return successResponse({ message: 'Product not found' }, 404);
  } catch (err) {
    return errorResponse(err as Error);
  }
};
