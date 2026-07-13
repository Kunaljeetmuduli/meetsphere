const statusCodeToCode = {
  400: "BAD_REQUEST",
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  409: "CONFLICT",
  429: "RATE_LIMITED",
};

export const notFound = (req, res) => {
  res.status(404).json({
    message: `Route ${req.originalUrl} not found`,
    code: "NOT_FOUND",
    requestId: req.requestId,
  });
};

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  const statusCode = err.statusCode || (res.statusCode === 200 ? 500 : res.statusCode);
  const response = {
    message: statusCode >= 500 ? "Internal Server Error" : err.message || "Request failed",
    code: err.code || statusCodeToCode[statusCode] || "INTERNAL_ERROR",
    requestId: req.requestId,
  };

  if (err.details && statusCode < 500) response.details = err.details;
  if (statusCode >= 500) {
    console.error(JSON.stringify({
      level: "error",
      event: "unhandled_error",
      requestId: req.requestId,
      message: err.message,
      stack: err.stack,
    }));
  }

  res.status(statusCode).json(response);
};

