# Runtime Engine: Deep-Dive Logic & Algorithms

This document provides a low-level analysis of the algorithms driving the No-Code execution engine.

---

## 🔄 The [traverseFlow](file:///home/phd/Desktop/no-code-api/backend/src/services/runtime/executor.js#163-362) Algorithm

The core of the execution engine is a recursive traversal function. Unlike a simple linear list, our engine treats the flow as a **Directed Graph**.

### 1. Loop Protection
To prevent server crashes, the engine uses a `visited` Set of Node IDs.
- Before executing a node, the engine checks if the ID is already in the `visited` set.
- If it is, an `Infinite loop detected` error is thrown immediately.
- **Optimization Note**: This handles simple cycles but not complex nested loops. A more advanced recursion depth limit is planned.

### 2. Time Budgeting
Every recursive call checks the `performance.now()` against the `startTime`.
- If `elapsed > 5000ms`, the traversal is aborted.
- This ensures that even "safe" but slow traversals (like a very long linear flow) don't hang the worker thread.

---

## 🌡️ Expression Resolution Logic

The [safeEvaluate](file:///home/phd/Desktop/no-code-api/backend/src/services/runtime/evaluator.js#16-117) function in [evaluator.js](file:///home/phd/Desktop/no-code-api/backend/src/services/runtime/evaluator.js) is responsible for bridging the gap between no-code templates and the JS runtime.

### 1. The "Single Expression" Shortcut
If a string is exactly `{{ ... }}`, the engine extracts the inner code and runs it.
- **Why?**: This preserves the data type. If `{{$.dbResult}}` is an array, [safeEvaluate](file:///home/phd/Desktop/no-code-api/backend/src/services/runtime/evaluator.js#16-117) returns the actual array reference, not a string representation.
- **Implementation**: Uses `match(/^\{\{(.+?)\}\}$/)`.

### 2. Embedded Template Literal Logic
If the string is `Hello {{$.user.name}}`, the engine uses `replace(/\{\{(.+?)\}\}/g, ...)` to perform token substitution.
- This always returns a **string**.
- **Edge Case**: If an embedded expression resolves to an object, the engine automatically calls `JSON.stringify()` on it before placing it in the string.

### 3. Raw Object Evaluation
Even if text doesn't have `{{ }}`, the engine checks if the string looks like an Object `{...}` or Array `[...]`.
- It first tries `JSON.parse()`.
- If that fails (e.g., due to missing quotes), it tries to evaluate it as a JS literal within the sandbox. This allows users to type "loose" JSON in the UI.

---

## 🗄️ MongoDB Data Transformation

Interacting with a NoSQL database requires specific data types that aren't natively available in JSON.

### 1. Deep [ObjectId](file:///home/phd/Desktop/no-code-api/backend/src/services/runtime/executor.js#47-69) Conversion
The [convertObjectIds](file:///home/phd/Desktop/no-code-api/backend/src/services/runtime/executor.js#47-69) function recursively walks through a filter or document object.
- **Signature**: [(obj) => resultObject](file:///home/phd/Desktop/no-code-api/backend/src/services/runtime/executor.js#20-21)
- **Logic**: It looks for any key named `_id` where the value is a 24-character hex string. 
- It also walks into nested objects and arrays, ensuring filters like `{"metadata.owner_id": "..."}` are also converted if the key ends in `_id` (current implementation matches exactly `_id`, but future versions will handle nested IDs).

### 2. Loose JSON Parsing ([parseIfJsonString](file:///home/phd/Desktop/no-code-api/backend/src/services/runtime/executor.js#467-495))
Many UI components store "Config" as strings. This utility:
1. Trims the string.
2. Checks if it starts with `{` or `[`.
3. Tries a "Strict Parse" (`JSON.parse`).
4. Tries a "Heuristic Fix": it attempts to fix common trailing comma errors before falling back to the raw string.

---

## 📡 Node Event Broadcasting

Collaboration is powered by the `onNodeEvent` callback passed from the `FlowExecutor`.
- **`node_started`**: Emitted before the switch statement.
- **`node_completed`**: Emitted after successful node execution.
- **`node_failed`**: Emitted in the `catch` block.
- **Impact**: These events are piped through the Socket.IO `flow:execution-broadcast` event, allowing other users to see nodes "light up" in real-time as they execute.
