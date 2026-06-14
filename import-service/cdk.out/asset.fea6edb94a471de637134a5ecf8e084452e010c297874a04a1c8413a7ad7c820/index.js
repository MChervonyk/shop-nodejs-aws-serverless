"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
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
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/handlers/importProductsFile.ts
var importProductsFile_exports = {};
__export(importProductsFile_exports, {
  handler: () => handler
});
module.exports = __toCommonJS(importProductsFile_exports);
var import_client_s3 = require("@aws-sdk/client-s3");
var import_s3_request_presigner = require("@aws-sdk/s3-request-presigner");
var BUCKET = process.env.BUCKET;
var s3Client = new import_client_s3.S3Client({});
var defaultHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "*",
  "Access-Control-Allow-Headers": "*"
};
var handler = async (event) => {
  console.log("importProductsFile event:", JSON.stringify(event));
  try {
    const fileName = event.queryStringParameters?.name;
    if (!fileName) {
      return {
        statusCode: 400,
        headers: defaultHeaders,
        body: JSON.stringify({ message: 'File name is required. Provide "name" query parameter.' })
      };
    }
    const command = new import_client_s3.PutObjectCommand({
      Bucket: BUCKET,
      Key: `uploaded/${fileName}`,
      ContentType: "text/csv"
    });
    const signedUrl = await (0, import_s3_request_presigner.getSignedUrl)(s3Client, command, { expiresIn: 60 });
    console.log("Generated signed URL for:", `uploaded/${fileName}`);
    return {
      statusCode: 200,
      headers: defaultHeaders,
      body: signedUrl
    };
  } catch (error) {
    console.error("Error:", error);
    return {
      statusCode: 500,
      headers: defaultHeaders,
      body: JSON.stringify({ message: error.message || "Internal server error" })
    };
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  handler
});
