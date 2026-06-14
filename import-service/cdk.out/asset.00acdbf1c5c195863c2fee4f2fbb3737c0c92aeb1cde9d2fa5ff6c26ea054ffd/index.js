"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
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

// node_modules/csv-parser/index.js
var require_csv_parser = __commonJS({
  "node_modules/csv-parser/index.js"(exports2, module2) {
    var { Transform } = require("stream");
    var [cr] = Buffer.from("\r");
    var [nl] = Buffer.from("\n");
    var defaults = {
      escape: '"',
      headers: null,
      mapHeaders: ({ header }) => header,
      mapValues: ({ value }) => value,
      newline: "\n",
      quote: '"',
      raw: false,
      separator: ",",
      skipComments: false,
      skipLines: null,
      maxRowBytes: Number.MAX_SAFE_INTEGER,
      strict: false
    };
    var CsvParser = class extends Transform {
      constructor(opts = {}) {
        super({ objectMode: true, highWaterMark: 16 });
        if (Array.isArray(opts)) opts = { headers: opts };
        const options = Object.assign({}, defaults, opts);
        options.customNewline = options.newline !== defaults.newline;
        for (const key of ["newline", "quote", "separator"]) {
          if (typeof options[key] !== "undefined") {
            [options[key]] = Buffer.from(options[key]);
          }
        }
        options.escape = (opts || {}).escape ? Buffer.from(options.escape)[0] : options.quote;
        this.state = {
          empty: options.raw ? Buffer.alloc(0) : "",
          escaped: false,
          first: true,
          lineNumber: 0,
          previousEnd: 0,
          rowLength: 0,
          quoted: false
        };
        this._prev = null;
        if (options.headers === false) {
          options.strict = false;
        }
        if (options.headers || options.headers === false) {
          this.state.first = false;
        }
        this.options = options;
        this.headers = options.headers;
      }
      parseCell(buffer, start, end) {
        const { escape, quote } = this.options;
        if (buffer[start] === quote && buffer[end - 1] === quote) {
          start++;
          end--;
        }
        let y = start;
        for (let i = start; i < end; i++) {
          if (buffer[i] === escape && i + 1 < end && buffer[i + 1] === quote) {
            i++;
          }
          if (y !== i) {
            buffer[y] = buffer[i];
          }
          y++;
        }
        return this.parseValue(buffer, start, y);
      }
      parseLine(buffer, start, end) {
        const { customNewline, escape, mapHeaders, mapValues, quote, separator, skipComments, skipLines } = this.options;
        end--;
        if (!customNewline && buffer.length && buffer[end - 1] === cr) {
          end--;
        }
        const comma = separator;
        const cells = [];
        let isQuoted = false;
        let offset = start;
        if (skipComments) {
          const char = typeof skipComments === "string" ? skipComments : "#";
          if (buffer[start] === Buffer.from(char)[0]) {
            return;
          }
        }
        const mapValue = (value) => {
          if (this.state.first) {
            return value;
          }
          const index = cells.length;
          const header = this.headers[index];
          return mapValues({ header, index, value });
        };
        for (let i = start; i < end; i++) {
          const isStartingQuote = !isQuoted && buffer[i] === quote;
          const isEndingQuote = isQuoted && buffer[i] === quote && i + 1 <= end && buffer[i + 1] === comma;
          const isEscape = isQuoted && buffer[i] === escape && i + 1 < end && buffer[i + 1] === quote;
          if (isStartingQuote || isEndingQuote) {
            isQuoted = !isQuoted;
            continue;
          } else if (isEscape) {
            i++;
            continue;
          }
          if (buffer[i] === comma && !isQuoted) {
            let value = this.parseCell(buffer, offset, i);
            value = mapValue(value);
            cells.push(value);
            offset = i + 1;
          }
        }
        if (offset < end) {
          let value = this.parseCell(buffer, offset, end);
          value = mapValue(value);
          cells.push(value);
        }
        if (buffer[end - 1] === comma) {
          cells.push(mapValue(this.state.empty));
        }
        const skip = skipLines && skipLines > this.state.lineNumber;
        this.state.lineNumber++;
        if (this.state.first && !skip) {
          this.state.first = false;
          this.headers = cells.map((header, index) => mapHeaders({ header, index }));
          this.emit("headers", this.headers);
          return;
        }
        if (!skip && this.options.strict && cells.length !== this.headers.length) {
          const e = new RangeError("Row length does not match headers");
          this.emit("error", e);
        } else {
          if (!skip) this.writeRow(cells);
        }
      }
      parseValue(buffer, start, end) {
        if (this.options.raw) {
          return buffer.slice(start, end);
        }
        return buffer.toString("utf-8", start, end);
      }
      writeRow(cells) {
        const headers = this.headers === false ? cells.map((value, index) => index) : this.headers;
        const row = cells.reduce((o, cell, index) => {
          const header = headers[index];
          if (header === null) return o;
          if (header !== void 0) {
            o[header] = cell;
          } else {
            o[`_${index}`] = cell;
          }
          return o;
        }, {});
        this.push(row);
      }
      _flush(cb) {
        if (this.state.escaped || !this._prev) return cb();
        this.parseLine(this._prev, this.state.previousEnd, this._prev.length + 1);
        cb();
      }
      _transform(data, enc, cb) {
        if (typeof data === "string") {
          data = Buffer.from(data);
        }
        const { escape, quote } = this.options;
        let start = 0;
        let buffer = data;
        if (this._prev) {
          start = this._prev.length;
          buffer = Buffer.concat([this._prev, data]);
          this._prev = null;
        }
        const bufferLength = buffer.length;
        for (let i = start; i < bufferLength; i++) {
          const chr = buffer[i];
          const nextChr = i + 1 < bufferLength ? buffer[i + 1] : null;
          this.state.rowLength++;
          if (this.state.rowLength > this.options.maxRowBytes) {
            return cb(new Error("Row exceeds the maximum size"));
          }
          if (!this.state.escaped && chr === escape && nextChr === quote && i !== start) {
            this.state.escaped = true;
            continue;
          } else if (chr === quote) {
            if (this.state.escaped) {
              this.state.escaped = false;
            } else {
              this.state.quoted = !this.state.quoted;
            }
            continue;
          }
          if (!this.state.quoted) {
            if (this.state.first && !this.options.customNewline) {
              if (chr === nl) {
                this.options.newline = nl;
              } else if (chr === cr) {
                if (nextChr !== nl) {
                  this.options.newline = cr;
                }
              }
            }
            if (chr === this.options.newline) {
              this.parseLine(buffer, this.state.previousEnd, i + 1);
              this.state.previousEnd = i + 1;
              this.state.rowLength = 0;
            }
          }
        }
        if (this.state.previousEnd === bufferLength) {
          this.state.previousEnd = 0;
          return cb();
        }
        if (bufferLength - this.state.previousEnd < data.length) {
          this._prev = data;
          this.state.previousEnd -= bufferLength - data.length;
          return cb();
        }
        this._prev = buffer;
        cb();
      }
    };
    module2.exports = (opts) => new CsvParser(opts);
  }
});

// src/handlers/importFileParser.ts
var importFileParser_exports = {};
__export(importFileParser_exports, {
  handler: () => handler
});
module.exports = __toCommonJS(importFileParser_exports);
var import_client_s3 = require("@aws-sdk/client-s3");
var import_client_sqs = require("@aws-sdk/client-sqs");
var import_csv_parser = __toESM(require_csv_parser());
var BUCKET = process.env.BUCKET;
var SQS_URL = process.env.SQS_URL;
var s3Client = new import_client_s3.S3Client({});
var sqsClient = new import_client_sqs.SQSClient({});
var handler = async (event) => {
  console.log("importFileParser event:", JSON.stringify(event));
  for (const record of event.Records) {
    const key = record.s3.object.key;
    console.log(`Processing file: ${key}`);
    const getCommand = new import_client_s3.GetObjectCommand({
      Bucket: BUCKET,
      Key: key
    });
    const response = await s3Client.send(getCommand);
    const stream = response.Body;
    await new Promise((resolve, reject) => {
      const records = [];
      stream.pipe((0, import_csv_parser.default)()).on("data", (data) => {
        records.push(data);
      }).on("error", (error) => {
        console.error("Error parsing CSV:", error);
        reject(error);
      }).on("end", async () => {
        console.log(`Parsed ${records.length} records from: ${key}`);
        for (const item of records) {
          await sqsClient.send(new import_client_sqs.SendMessageCommand({
            QueueUrl: SQS_URL,
            MessageBody: JSON.stringify(item)
          }));
        }
        console.log(`Sent ${records.length} messages to SQS`);
        const newKey = key.replace("uploaded/", "parsed/");
        await s3Client.send(new import_client_s3.CopyObjectCommand({
          Bucket: BUCKET,
          CopySource: `${BUCKET}/${key}`,
          Key: newKey
        }));
        console.log(`Copied to: ${newKey}`);
        await s3Client.send(new import_client_s3.DeleteObjectCommand({
          Bucket: BUCKET,
          Key: key
        }));
        console.log(`Deleted original: ${key}`);
        resolve();
      });
    });
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  handler
});
