import vm from "vm";

export const ALLOWED_GLOBALS = {
  Date,
  Math,
  JSON,
  Object,
  Array,
  String,
  Number,
  Boolean,
  RegExp,
  console: { log: () => {} }, // No-op logging
};

// === SAFE EVALUATOR ===
export const safeEvaluate = (expr, context) => {
  if (expr === null || expr === undefined) return expr;
  if (typeof expr !== "object" && typeof expr !== "string") return expr;

  if (typeof expr === "string") {
    // If the entire string is a single {{expression}}, return the raw value (preserves type)
    const singleExprMatch = expr.match(/^\{\{(.+?)\}\}$/);
    if (singleExprMatch) {
      try {
        const sandbox = {
          ...ALLOWED_GLOBALS,
          ...context.variables,
          $: context.variables,
          variables: context.variables,
          req: context.request,
          request: context.request,
        };

        const script = new vm.Script(`(${singleExprMatch[1].trim()})`, {
          filename: "expression.vm",
          timeout: 1000,
        });

        return script.runInNewContext(sandbox, { timeout: 1000 });
      } catch (e) {
        context.errors.push(
          `Expression error: ${singleExprMatch[1]} → ${e.message}`,
        );
        return null;
      }
    }

    // For strings with embedded expressions, do string replacement
    let processed = expr.replace(/\{\{(.+?)\}\}/g, (_, code) => {
      try {
        const sandbox = {
          ...ALLOWED_GLOBALS,
          ...context.variables, // Spread variables directly so {{users}} works
          $: context.variables,
          variables: context.variables,
          req: context.request,
          request: context.request,
        };

        const script = new vm.Script(`(${code.trim()})`, {
          filename: "expression.vm",
          timeout: 1000,
        });

        const result = script.runInNewContext(sandbox, { timeout: 1000 });
        // Handle arrays/objects by JSON stringifying them
        if (typeof result === "object" && result !== null) {
          return JSON.stringify(result);
        }
        return result;
      } catch (e) {
        context.errors.push(`Expression error: ${code} → ${e.message}`);
        return null;
      }
    });

    // Ensure raw JS objects/arrays typed without {{ }} are evaluated dynamically
    let trimmed = processed.trim();
    if ((trimmed.startsWith("{") && trimmed.endsWith("}")) || (trimmed.startsWith("[") && trimmed.endsWith("]"))) {
      try {
        return JSON.parse(trimmed); // Try strict JSON first
      } catch {
        try {
          const sandbox = {
            ...ALLOWED_GLOBALS,
            ...context.variables,
            $: context.variables,
            variables: context.variables,
            req: context.request,
            request: context.request,
          };
          const script = new vm.Script(`(${trimmed})`, {
            filename: "expression.vm",
            timeout: 1000,
          });
          return script.runInNewContext(sandbox, { timeout: 1000 });
        } catch (evalErr) {
          return processed; // Fallback to raw string
        }
      }
    }

    return processed;
  }

  if (expr && typeof expr === "object") {
    const result = Array.isArray(expr) ? [] : {};
    for (const [key, val] of Object.entries(expr)) {
      result[key] = safeEvaluate(val, context);
    }
    return result;
  }

  return expr;
};
