# Runtime Folder Technical Guide

This guide details the specific modules within the `backend/src/services/runtime` directory, which form the heart of the No-Code execution engine.

---

## 📂 Folder Structure

| File | Purpose | Key Responsibilities |
| :--- | :--- | :--- |
| `index.js` | Internal Router | Exposes the `/execute/:flowId` endpoint for internal triggers. |
| `executor.js` | Traverse Engine | Orchestrates node-by-node execution and state transitions. |
| `evaluator.js` | Expression Engine | Safely parses and evaluates `{{var}}` expressions using `vm`. |
| `mongoExecutors.js` | Persistence Logic | Detailed implementation of data operations for MongoDB nodes. |
| `routes.js` | Mounting Logic | Glue code to mount the runtime router to the main app. |

---

## 🛠️ Module Deep-Dive

### 1. Internal Router (`index.js`)
This module allows other parts of the system to programmatically trigger a flow execution.
- **Authentication**: Uses the `authenticate` middleware to ensure only authorized system requests can trigger flows.
- **SQL Integration**: Retrieves the flow definition (nodes/edges) from the PostgreSQL database before handing it over to the executor.

### 2. Expression Engine (`evaluator.js`)
Responsible for resolving dynamic data at runtime.
- **Sandboxing**: Uses Node's `vm` to isolate user code.
- **Embedded vs. Raw**: 
    - `{{request.body}}` -> Returns the raw object (preserves type).
    - `Hello {{request.body.name}}!` -> Returns a formatted string.
- **Smart Parsing**: Automatically identifies and parses JSON strings to ensure data can be manipulated as objects.

### 3. MongoDB Handlers (`mongoExecutors.js`)
Encapsulates the complexity of interacting with the document store.
- **Type Conversions**: Automatically converts string IDs to `ObjectId` using `convertObjectIds`.
- **Sanitization**: Validates collection names against regex patterns to prevent injection attacks.
- **Smart Updates**: Detects if the user provided MongoDB operators (like `$set`) or if it needs to wrap the update in a `$set` automatically.

---

## ⚡ Module-Specific Optimizations

### 🚀 Performance
- **Pre-Compiled Scripts**: In `evaluator.js`, cache `vm.Script` instances for static expressions to bypass the compilation overhead on every execution.
- **Internal Execution Caching**: In `index.js`, cache the flow definition from SQL to avoid redundant DB lookups for high-frequency internal calls.

### 🛡️ Robustness
- **Strict Collection Names**: Deny any collection name that contains special characters beyond `[a-zA-Z0-9_-]`.
- **Timeout Management**: Pass a unified `AbortSignal` across the evaluator and mongo executors to ensure a single timeout kills the entire execution chain instantly.

### 🧩 Extensibility
- **Executor Plugin Registry**: Instead of importing all handlers into `executor.js`, move to a registration pattern where `mongoExecutors` registers itself to the engine, making it easier to add new DB types (SQL, Redis, etc.) in the future.
