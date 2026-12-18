import { createEmulatorServer, sendJson } from "vibestack/emulate";

export function startWebhookEmulator(options = {}) {
  return createEmulatorServer({
    options: {
      host: options.host ?? "127.0.0.1",
      port: options.port ?? 0,
    },
    createInitial: () => ({ deliveries: [] }),
    onRequest: (req, res, ctx) => {
      if (req.method === "POST" && req.pathname === "/webhooks/counter-audit") {
        const body = req.body && typeof req.body === "object" ? req.body : {};
        const authHeader = req.headers.authorization;
        const hasBearerAuth =
          typeof authHeader === "string" &&
          authHeader.startsWith("Bearer ") &&
          authHeader.length > "Bearer ".length;
        const delivery = {
          event: String(body.event ?? "unknown"),
          value: Number(body.value ?? -1),
          totalUpdates: Number(body.totalUpdates ?? -1),
          hasBearerAuth,
        };
        const current = ctx.getState(req.namespace);
        ctx.setState({ deliveries: [...current.deliveries, delivery] }, req.namespace);
        sendJson(res, 202, { accepted: true, count: current.deliveries.length + 1 });
        return;
      }
      sendJson(res, 404, { error: "not_found" });
    },
  });
}
