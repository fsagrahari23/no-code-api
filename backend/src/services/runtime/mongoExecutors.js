import { ObjectId } from "mongodb";
import { safeEvaluate } from "./evaluator.js";

const MAX_QUERY_LIMIT = 100; // Max MongoDB query results

// Helper: Convert _id string to ObjectId in filter objects
export const convertObjectIds = (obj) => {
  if (!obj || typeof obj !== "object") return obj;

  const result = Array.isArray(obj) ? [] : {};

  for (const [key, value] of Object.entries(obj)) {
    if (
      key === "_id" &&
      typeof value === "string" &&
      /^[a-f\d]{24}$/i.test(value)
    ) {
      result[key] = new ObjectId(value);
    } else if (typeof value === "object" && value !== null) {
      result[key] = convertObjectIds(value);
    } else {
      result[key] = value;
    }
  }

  return result;
};

// Helper to parse JSON strings into objects
export const parseIfJsonString = (value) => {
  if (typeof value !== "string") return value;

  let trimmed = value.trim();

  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      return JSON.parse(trimmed);
    } catch {
      try {
        // attempt simple fixes
        trimmed = trimmed.replace(/,\s*}/g, "}");
        trimmed = trimmed.replace(/,\s*]/g, "]");

        if (!trimmed.endsWith("}") && trimmed.startsWith("{")) {
          trimmed += "}";
        }

        return JSON.parse(trimmed);
      } catch {
        return value;
      }
    }
  }

  return value;
};

export const executeMongoFind = async (node, context) => {
  const {
    collection = "items",
    query = {},
    limit = 50,
    projection = {},
    outputVar,
  } = node.data?.config || {};
  const evaluatedQuery = convertObjectIds(
    parseIfJsonString(safeEvaluate(query, context)),
  );
  const evaluatedProjection = parseIfJsonString(
    safeEvaluate(projection, context),
  );

  console.log(
    `[MongoFind] Collection: ${collection}, Query:`,
    evaluatedQuery,
    `OutputVar: ${outputVar || node.id}`,
  );

  try {
    if (!context.mongoConnection) {
      console.log("[MongoFind] ERROR: No database connection available");
      throw new Error("No database connection available");
    }

    const db = context.mongoConnection.db();
    const col = db.collection(collection);

    // Validate collection name to prevent injection
    if (!/^[a-zA-Z0-9_-]+$/.test(collection)) {
      throw new Error(`Invalid collection name: ${collection}`);
    }

    const results = await col
      .find(evaluatedQuery)
      .project(evaluatedProjection)
      .limit(Math.min(limit, MAX_QUERY_LIMIT))
      .toArray();

    console.log(`[MongoFind] Found ${results.length} documents`);
    // Store in outputVar if provided, otherwise use node ID
    const varName = outputVar || node.id;
    context.response = results;
    context.outVar = varName;
    context.variables[varName] = results;
  } catch (err) {
    console.log(`[MongoFind] ERROR: ${err.message}`);
    throw new Error(`Find failed in "${collection}": ${err.message}`);
  }
};

export const executeMongoInsert = async (node, context) => {
  const {
    collection = "items",
    document = {},
    outputVar,
  } = node.data?.config || {};

  const evaluatedDoc = parseIfJsonString(safeEvaluate(document, context));

  console.log(
    `[MongoInsert] Collection: ${collection}, Document:`,
    evaluatedDoc,
  );

  try {
    if (!context.mongoConnection) {
      throw new Error("No database connection available");
    }

    if (!/^[a-zA-Z0-9_-]+$/.test(collection)) {
      throw new Error(`Invalid collection name: ${collection}`);
    }

    const db = context.mongoConnection.db();
    const col = db.collection(collection);

    // Ensure document is an object
    let docToInsert =
      typeof evaluatedDoc === "object" && evaluatedDoc !== null
        ? evaluatedDoc
        : { value: evaluatedDoc };

    const result = await col.insertOne({
      ...docToInsert,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    context.outVar = outputVar;

    const varName = outputVar || node.id;

    context.variables[varName] = {
      insertedId: result.insertedId,
      ...docToInsert,
    };
  } catch (err) {
    throw new Error(`Insert failed in "${collection}": ${err.message}`);
  }
};

export const executeMongoUpdate = async (node, context) => {
  const {
    collection = "items",
    filter = {},
    update = {},
    action = "updateOne",
    outputVar,
  } = node.data?.config || {};

  console.log(`[MongoUpdate] Raw filter from config:`, filter);
  console.log(`[MongoUpdate] Context request.params:`, context.request.params);
  console.log(
    `[MongoUpdate] Context variables:`,
    Object.keys(context.variables),
  );

  const evaluatedFilter = convertObjectIds(
    parseIfJsonString(safeEvaluate(filter, context)),
  );
  const evaluatedUpdate = parseIfJsonString(safeEvaluate(update, context));

  console.log(
    `[MongoUpdate] Collection: ${collection}, Evaluated Filter:`,
    JSON.stringify(evaluatedFilter),
    `Update:`,
    JSON.stringify(evaluatedUpdate),
  );

  try {
    if (!context.mongoConnection) {
      throw new Error("No database connection available");
    }

    const db = context.mongoConnection.db();
    const col = db.collection(collection);

    if (!/^[a-zA-Z0-9_-]+$/.test(collection)) {
      throw new Error(`Invalid collection name: ${collection}`);
    }

    let result;
    // Check if user already provided update operators like $set, $inc, etc.
    const hasUpdateOperator =
      evaluatedUpdate &&
      Object.keys(evaluatedUpdate).some((k) => k.startsWith("$"));
    const updateDoc = hasUpdateOperator
      ? {
          ...evaluatedUpdate,
          $set: { ...(evaluatedUpdate.$set || {}), updatedAt: new Date() },
        }
      : { $set: { ...evaluatedUpdate, updatedAt: new Date() } };

    if (action === "updateOne") {
      result = await col.updateOne(evaluatedFilter, updateDoc);
    } else {
      result = await col.updateMany(evaluatedFilter, updateDoc);
    }

    const varName = outputVar || node.id;
    context.variables[varName] = {
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
    };
  } catch (err) {
    throw new Error(`Update failed in "${collection}": ${err.message}`);
  }
};

export const executeMongoDelete = async (node, context) => {
  const {
    collection = "items",
    filter = {},
    action = "deleteOne",
    outputVar,
  } = node.data?.config || {};
  const evaluatedFilter = convertObjectIds(
    parseIfJsonString(safeEvaluate(filter, context)),
  );

  console.log(
    `[MongoDelete] Collection: ${collection}, Filter:`,
    evaluatedFilter,
  );

  try {
    if (!context.mongoConnection) {
      throw new Error("No database connection available");
    }

    const db = context.mongoConnection.db();
    const col = db.collection(collection);

    if (!/^[a-zA-Z0-9_-]+$/.test(collection)) {
      throw new Error(`Invalid collection name: ${collection}`);
    }

    let result;
    if (action === "deleteOne") {
      result = await col.deleteOne(evaluatedFilter);
    } else {
      result = await col.deleteMany(evaluatedFilter);
    }

    const varName = outputVar || node.id;
    context.variables[varName] = { deletedCount: result.deletedCount };
  } catch (err) {
    throw new Error(`Delete failed in "${collection}": ${err.message}`);
  }
};
