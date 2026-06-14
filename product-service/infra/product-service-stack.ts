import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as path from 'path';
import { Construct } from 'constructs';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';

export class ProductServiceStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const sharedLambdaProps: Partial<lambda.FunctionProps> = {
      runtime: lambda.Runtime.NODEJS_18_X,
      environment: {
        PRODUCT_AWS_REGION: 'us-east-1',
      },
    };

    // Lambda: getProductsList
    const getProductsList = new NodejsFunction(this, 'GetProductsListFunction', {
      ...sharedLambdaProps,
      functionName: 'getProductsList',
      entry: path.join(__dirname, '..', 'src', 'handlers', 'getProductsList.ts'),
      handler: 'handler',
    });

    // Lambda: getProductsById
    const getProductsById = new NodejsFunction(this, 'GetProductsByIdFunction', {
      ...sharedLambdaProps,
      functionName: 'getProductsById',
      entry: path.join(__dirname, '..', 'src', 'handlers', 'getProductsById.ts'),
      handler: 'handler',
    });

    // API Gateway
    const api = new apigateway.RestApi(this, 'ProductServiceApi', {
      restApiName: 'Product Service',
      description: 'Product Service API Gateway',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['*'],
      },
    });

    // GET /products
    const productsResource = api.root.addResource('products');
    productsResource.addMethod('GET', new apigateway.LambdaIntegration(getProductsList));

    // GET /products/{productId}
    const productByIdResource = productsResource.addResource('{productId}');
    productByIdResource.addMethod('GET', new apigateway.LambdaIntegration(getProductsById));

    // Outputs
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url ?? '',
      description: 'Product Service API URL',
    });
  }
}
