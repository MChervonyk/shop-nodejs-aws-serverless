import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as snsSubscriptions from 'aws-cdk-lib/aws-sns-subscriptions';
import * as lambdaEventSources from 'aws-cdk-lib/aws-lambda-event-sources';
import * as path from 'path';
import { Construct } from 'constructs';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';

export class ProductServiceStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const sharedLambdaProps: Partial<lambda.FunctionProps> = {
      runtime: lambda.Runtime.NODEJS_18_X,
      environment: {
        PRODUCT_AWS_REGION: 'eu-west-1',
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

    // SQS Queue: catalogItemsQueue
    const catalogItemsQueue = new sqs.Queue(this, 'CatalogItemsQueue', {
      queueName: 'catalogItemsQueue',
    });

    // SNS Topic: createProductTopic
    const createProductTopic = new sns.Topic(this, 'CreateProductTopic', {
      topicName: 'createProductTopic',
    });

    // Email subscription for SNS
    createProductTopic.addSubscription(
      new snsSubscriptions.EmailSubscription('mykhailo_chervonyk@epam.com')
    );

    // Lambda: catalogBatchProcess
    const catalogBatchProcess = new NodejsFunction(this, 'CatalogBatchProcessFunction', {
      ...sharedLambdaProps,
      functionName: 'catalogBatchProcess',
      entry: path.join(__dirname, '..', 'src', 'handlers', 'catalogBatchProcess.ts'),
      handler: 'handler',
      environment: {
        ...sharedLambdaProps.environment,
        SNS_TOPIC_ARN: createProductTopic.topicArn,
      },
    });

    // Grant SNS publish permissions to catalogBatchProcess
    createProductTopic.grantPublish(catalogBatchProcess);

    // SQS triggers catalogBatchProcess with batchSize 5
    catalogBatchProcess.addEventSource(
      new lambdaEventSources.SqsEventSource(catalogItemsQueue, {
        batchSize: 5,
      })
    );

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

    new cdk.CfnOutput(this, 'CatalogItemsQueueUrl', {
      value: catalogItemsQueue.queueUrl,
      description: 'SQS Queue URL for catalog items',
    });

    new cdk.CfnOutput(this, 'CatalogItemsQueueArn', {
      value: catalogItemsQueue.queueArn,
      description: 'SQS Queue ARN for catalog items',
      exportName: 'CatalogItemsQueueArn',
    });

    new cdk.CfnOutput(this, 'CatalogItemsQueueUrlOutput', {
      value: catalogItemsQueue.queueUrl,
      description: 'SQS Queue URL for catalog items',
      exportName: 'CatalogItemsQueueUrl',
    });
  }
}
