import { randomUUID } from "crypto";

export const requestContext = (req, res, next) => {
  const incomingId = req.get("x-request-id");
  req.requestId = incomingId && incomingId.length <= 100 ? incomingId : randomUUID();
  res.setHeader("x-request-id", req.requestId);
  const startedAt = process.hrtime.bigint();

  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
    console.log(JSON.stringify({
      level: res.statusCode >= 500 ? "error" : "info",
      event: "http_request",
      requestId: req.requestId,
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      durationMs: Number(durationMs.toFixed(1)),
      userId: req.user?.id,
    }));
  });

  next();
};

