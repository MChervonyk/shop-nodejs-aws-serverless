import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { InMemoryProductService } from '../services/in-memory-product-service';
import { successResponse, errorResponse } from '../utils/apiResponseBuilder';
import { winstonLogger } from '../utils/winstonLogger';

const productService = new InMemoryProductService();

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    winstonLogger.logRequest(`Incoming event: ${JSON.stringify(event)}`);

    const products = await productService.getAllProducts();

    winstonLogger.logRequest(`Received products: ${JSON.stringify(products)}`);

    return successResponse(products);
  } catch (err) {
    return errorResponse(err as Error);
  }
};
