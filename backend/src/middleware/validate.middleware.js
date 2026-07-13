const formatIssues = (issues) =>
  issues.map((issue) => ({
    field: issue.path.join("."),
    message: issue.message,
  }));

const applySchema = (schema, value) => {
  const result = schema.safeParse(value);

  if (!result.success) {
    return {
      ok: false,
      errors: formatIssues(result.error.issues),
    };
  }

  return { ok: true, data: result.data };
};

export const validateRequest =
  ({ body, params, query } = {}) =>
  (req, res, next) => {
    const segments = [
      ["body", body],
      ["params", params],
      ["query", query],
    ].filter(([, schema]) => Boolean(schema));

    for (const [segment, schema] of segments) {
      const result = applySchema(schema, req[segment]);

      if (!result.ok) {
        return res.status(400).json({
          message: "Validation failed",
          code: "VALIDATION_ERROR",
          fieldErrors: result.errors,
          requestId: req.requestId,
        });
      }

      req[segment] = result.data;
    }

    return next();
  };
