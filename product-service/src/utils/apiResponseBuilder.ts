import { APIGatewayProxyResult } from 'aws-lambda';
import { winstonLogger } from './winstonLogger';

const defaultHeaders = {
  'Access-Control-Allow-Methods': '*',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Allow-Origin': '*',
};

const errorResponse = (err: Error, statusCode: number = 500): APIGatewayProxyResult => {
  winstonLogger.logError(`Error: ${err.message}`);

  return {
    statusCode,
    headers: { ...defaultHeaders },
    body: JSON.stringify({ message: err.message || 'Something went wrong !!!' }),
  };
};

const successResponse = (body: object, statusCode: number = 200): APIGatewayProxyResult => {
  winstonLogger.logRequest('Lambda successfully invoked and finished');

  return {
    statusCode,
    headers: { ...defaultHeaders },
    body: JSON.stringify(body),
  };
};

export { errorResponse, successResponse };
