"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/handlers/catalogBatchProcess.ts
var catalogBatchProcess_exports = {};
__export(catalogBatchProcess_exports, {
  handler: () => handler
});
module.exports = __toCommonJS(catalogBatchProcess_exports);
var import_client_sns = require("@aws-sdk/client-sns");

// src/services/products-data.json
var products_data_default = [
  {
    count: 4,
    description: "Improving the Design of Existing Code \u201Dshed light on the refactoring process, describing the principles and best practices for its implementation.",
    id: "7567ec4b-b10c-48c5-9345-fc73c48a80aa",
    price: 2.4,
    title: "Refactoring by M. Fowler",
    logo: "https://r5.readrate.com/img/pictures/basic/792/792600/7926007/w800h317-76be96b9.jpg"
  },
  {
    count: 6,
    description: "\u201CPragmatic programmer. The path from apprentice to master\u201D will tell you everything a person needs to know, starting his way in the field of IT projects. Almost a cult book. You will learn how to deal with software shortcomings, how to create a dynamic, effective and adaptable program, how to form a successful team of programmers.",
    id: "7567ec4b-b10c-48c5-9345-fc73c48a80a0",
    price: 10,
    title: "Pragmatic programmer. The path from apprentice to master. Andrew Hunt, David Thomas",
    logo: "https://r2.readrate.com/img/pictures/basic/792/792600/7926008/w800h317-89405d1d.jpg"
  },
  {
    count: 7,
    description: "Perfect code. Master-class - an updated edition of the time-tested bestseller. A book that makes you think and helps you create the perfect code. And it doesn't matter if you are a beginner or a pro, in this publication you will definitely find information for growth and work on your project.",
    id: "7567ec4b-b10c-48c5-9345-fc73c48a80a2",
    price: 23,
    title: "Perfect code. Master Class. Steve McConnell",
    logo: "https://r5.readrate.com/img/pictures/basic/792/792600/7926009/w800h317-da60182f.jpg"
  },
  {
    count: 12,
    description: 'The book \u201CAt the peak. How to maintain maximum efficiency without burnout "is especially necessary for programmers who are accustomed to plunge headlong into work, not keeping track of time and waste of resources such as strength and health. ',
    id: "7567ec4b-b10c-48c5-9345-fc73c48a80a1",
    price: 15,
    title: "At the peak. How to maintain maximum efficiency without burnout. Brad Stahlberg, Steve Magness",
    logo: "https://r2.readrate.com/img/pictures/basic/792/792601/7926010/w800h317-04d81319.jpg"
  },
  {
    count: 7,
    description: "This book is interesting to read for both a beginner and an experienced programmer. The authors clearly and humorously talk about the fact that programming is in many ways communication. Programming style, naming, commenting, working with someone else's code - often agreements develop exactly where there is strict regulation at the programming language level.",
    id: "7567ec4b-b10c-48c5-9345-fc73c48a80a2",
    price: 23,
    title: "Programming without fools. Katrin Passig, Johannes Jander",
    logo: "https://r2.readrate.com/img/pictures/basic/792/792601/7926014/w800h317-a1bf3137.jpg"
  },
  {
    count: 8,
    description: `Updated anniversary edition of the legendary book "Design Patterns". Many programming problems tend to be repetitive and duplicative. Developers around the world are solving completely identical problems and finding similar solutions. If you don't want to reinvent the wheel, use the ready-made design patterns that this book is about to work with.`,
    id: "7567ec4b-b10c-48c5-9345-fc73348a80a1",
    price: 15,
    title: "Head First. Design patterns. Eric Freeman, Elizabeth Freeman",
    logo: "https://r5.readrate.com/img/pictures/basic/792/792601/7926015/w800h317-8f4d4f25.jpg"
  },
  {
    count: 2,
    description: "Can you easily change the code and get immediate feedback on the changes you make? How clear is this code? If you come across legacy code, Michael K. Feathers's book on working with it comes in handy.\n\nIn the book Effectively Working with Legacy Code, you will find information about mechanisms for making changes to software, porting legacy code to testing tools, writing tests that prevent new errors from being introduced into the code, and applying methods suitable for any language or platform. sample code in Java, C ++, C, and C #. In addition, you will learn how to pinpoint where changes need to be made in your code, how to work with legacy code that is not object-oriented, and much more.",
    id: "7567ec4b-b10c-48c5-9445-fc73c48a80a2",
    price: 23,
    title: "Effective work with legacy code. Michael K. Feathers",
    logo: "https://r2.readrate.com/img/pictures/basic/792/792600/7926006/w800h317-535b11eb.jpg"
  },
  {
    count: 3,
    description: "This publication is a collection of useful tips, many of which can only be formulated on our own experience after many years of work in the industry. There is no description of specific technologies, algorithms and programming languages - this is not the value of the Fanatic Programmer. The book will tell you how to overcome lack of motivation, choose the right priorities, understand the psychology of programming, build relationships with management and colleagues, etc.",
    id: "7567ec4b-b10c-45c5-9345-fc73c48a80a1",
    price: 15,
    title: "Fanatic programmer. Chad Fowler",
    logo: "https://r5.readrate.com/img/pictures/basic/792/792601/7926011/w800h317-16272c40.jpg"
  }
];

// node_modules/uuid/dist/esm-node/rng.js
var import_crypto = __toESM(require("crypto"));
var rnds8Pool = new Uint8Array(256);
var poolPtr = rnds8Pool.length;
function rng() {
  if (poolPtr > rnds8Pool.length - 16) {
    import_crypto.default.randomFillSync(rnds8Pool);
    poolPtr = 0;
  }
  return rnds8Pool.slice(poolPtr, poolPtr += 16);
}

// node_modules/uuid/dist/esm-node/regex.js
var regex_default = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}|00000000-0000-0000-0000-000000000000)$/i;

// node_modules/uuid/dist/esm-node/validate.js
function validate(uuid) {
  return typeof uuid === "string" && regex_default.test(uuid);
}
var validate_default = validate;

// node_modules/uuid/dist/esm-node/stringify.js
var byteToHex = [];
for (let i = 0; i < 256; ++i) {
  byteToHex.push((i + 256).toString(16).substr(1));
}
function stringify(arr, offset = 0) {
  const uuid = (byteToHex[arr[offset + 0]] + byteToHex[arr[offset + 1]] + byteToHex[arr[offset + 2]] + byteToHex[arr[offset + 3]] + "-" + byteToHex[arr[offset + 4]] + byteToHex[arr[offset + 5]] + "-" + byteToHex[arr[offset + 6]] + byteToHex[arr[offset + 7]] + "-" + byteToHex[arr[offset + 8]] + byteToHex[arr[offset + 9]] + "-" + byteToHex[arr[offset + 10]] + byteToHex[arr[offset + 11]] + byteToHex[arr[offset + 12]] + byteToHex[arr[offset + 13]] + byteToHex[arr[offset + 14]] + byteToHex[arr[offset + 15]]).toLowerCase();
  if (!validate_default(uuid)) {
    throw TypeError("Stringified UUID is invalid");
  }
  return uuid;
}
var stringify_default = stringify;

// node_modules/uuid/dist/esm-node/v4.js
function v4(options, buf, offset) {
  options = options || {};
  const rnds = options.random || (options.rng || rng)();
  rnds[6] = rnds[6] & 15 | 64;
  rnds[8] = rnds[8] & 63 | 128;
  if (buf) {
    offset = offset || 0;
    for (let i = 0; i < 16; ++i) {
      buf[offset + i] = rnds[i];
    }
    return buf;
  }
  return stringify_default(rnds);
}
var v4_default = v4;

// src/services/in-memory-product-service.ts
var InMemoryProductService = class {
  getProductById(id) {
    return Promise.resolve(products_data_default.find((product) => product.id === id));
  }
  getAllProducts() {
    return Promise.resolve(products_data_default);
  }
  create(product) {
    products_data_default.push({
      id: v4_default(),
      ...product
    });
    return Promise.resolve(products_data_default[products_data_default.length - 1]);
  }
};

// src/handlers/catalogBatchProcess.ts
var SNS_TOPIC_ARN = process.env.SNS_TOPIC_ARN;
var snsClient = new import_client_sns.SNSClient({});
var productService = new InMemoryProductService();
var handler = async (event) => {
  console.log("catalogBatchProcess event:", JSON.stringify(event));
  const createdProducts = [];
  for (const record of event.Records) {
    try {
      const product = JSON.parse(record.body);
      console.log("Creating product:", JSON.stringify(product));
      const created = await productService.create({
        title: product.title,
        description: product.description,
        price: Number(product.price),
        logo: product.logo || "",
        count: Number(product.count) || 0
      });
      console.log("Product created:", JSON.stringify(created));
      createdProducts.push(created.title || product.title);
    } catch (error) {
      console.error("Error processing record:", record.body, error);
    }
  }
  if (createdProducts.length > 0) {
    const message = `The following products have been created:

${createdProducts.map((title, i) => `${i + 1}. ${title}`).join("\n")}`;
    await snsClient.send(new import_client_sns.PublishCommand({
      TopicArn: SNS_TOPIC_ARN,
      Subject: `New Products Created (${createdProducts.length})`,
      Message: message
    }));
    console.log("SNS notification sent for products:", createdProducts);
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  handler
});
