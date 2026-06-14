import * as cdk from 'aws-cdk-lib';
import { ProductServiceStack } from './product-service-stack';

const app = new cdk.App();

new ProductServiceStack(app, 'ProductServiceStack', {
  env: {
    region: 'eu-west-1',
  },
});
