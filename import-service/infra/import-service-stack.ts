import * as cdk from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as s3n from 'aws-cdk-lib/aws-s3-notifications';
import * as path from 'path';
import { Construct } from 'constructs';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';

export class ImportServiceStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // Reference the SQS queue from ProductServiceStack
    const catalogItemsQueueArn = cdk.Fn.importValue('CatalogItemsQueueArn');
    const catalogItemsQueueUrl = cdk.Fn.importValue('CatalogItemsQueueUrl');
    const catalogItemsQueue = sqs.Queue.fromQueueArn(this, 'CatalogItemsQueue', catalogItemsQueueArn);

    // S3 Bucket for file imports
    const importBucket = new s3.Bucket(this, 'ImportBucket', {
      bucketName: 'import-service-mchervonyk',
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
      cors: [
        {
          allowedHeaders: ['*'],
          allowedMethods: [s3.HttpMethods.GET, s3.HttpMethods.PUT],
          allowedOrigins: ['*'],
        },
      ],
    });

    const sharedLambdaProps: Partial<lambda.FunctionProps> = {
      runtime: lambda.Runtime.NODEJS_18_X,
      environment: {
        BUCKET: importBucket.bucketName,
      },
    };

    // Lambda: importProductsFile
    const importProductsFile = new NodejsFunction(this, 'ImportProductsFileFunction', {
      ...sharedLambdaProps,
      functionName: 'importProductsFile',
      entry: path.join(__dirname, '..', 'src', 'handlers', 'importProductsFile.ts'),
      handler: 'handler',
    });

    // Lambda: importFileParser
    const importFileParser = new NodejsFunction(this, 'ImportFileParserFunction', {
      ...sharedLambdaProps,
      functionName: 'importFileParser',
      entry: path.join(__dirname, '..', 'src', 'handlers', 'importFileParser.ts'),
      handler: 'handler',
      environment: {
        ...sharedLambdaProps.environment,
        BUCKET: importBucket.bucketName,
        SQS_URL: catalogItemsQueueUrl,
      },
    });

    // Grant S3 permissions
    importBucket.grantReadWrite(importProductsFile);
    importBucket.grantReadWrite(importFileParser);

    // Grant SQS send permissions to importFileParser
    catalogItemsQueue.grantSendMessages(importFileParser);

    // S3 event notification: trigger importFileParser on object created in uploaded/
    importBucket.addEventNotification(
      s3.EventType.OBJECT_CREATED,
      new s3n.LambdaDestination(importFileParser),
      { prefix: 'uploaded/' }
    );

    // API Gateway
    const api = new apigateway.RestApi(this, 'ImportServiceApi', {
      restApiName: 'Import Service',
      description: 'Import Service API Gateway',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['*'],
      },
    });

    // GET /import
    const importResource = api.root.addResource('import');
    importResource.addMethod('GET', new apigateway.LambdaIntegration(importProductsFile), {
      requestParameters: {
        'method.request.querystring.name': true,
      },
    });

    // Outputs
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url ?? '',
      description: 'Import Service API URL',
    });

    new cdk.CfnOutput(this, 'BucketName', {
      value: importBucket.bucketName,
      description: 'Import S3 Bucket Name',
    });
  }
}
