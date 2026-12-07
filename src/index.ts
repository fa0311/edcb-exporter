import { createServer } from "node:http";
import { Gauge, Registry } from "prom-client";
import { fetchRecInfoList } from "./edcb.js";
import { parseEnv } from "./env.js";
import { failedRecordings } from "./failed-recordings.js";

const env = parseEnv(process.env);
const window = Temporal.Duration.from({ seconds: Math.round(env.FAILURE_WINDOW_HOURS * 3600) });

const registry = new Registry();
const failed = new Gauge({
  name: "edcb_recording_failed",
  help: "Recordings that failed recently. The value is always 1.",
  labelNames: ["id", "title", "service", "start", "reason"],
  registers: [registry],
});

const server = createServer(async (request, response) => {
  if (request.url !== "/metrics") {
    response.writeHead(404).end();
    return;
  }

  // スクレイプのたびに EDCB へ問い合わせる。失敗したら 500 を返し、Prometheus の up で気づけるようにする
  try {
    const failures = failedRecordings(await fetchRecInfoList(env.EDCB_URL), {
      timeZone: env.EDCB_TIME_ZONE,
      window,
      now: Temporal.Now.instant(),
    });

    failed.reset();
    for (const failure of failures) {
      failed.set(failure, 1);
    }

    response.writeHead(200, { "content-type": registry.contentType }).end(await registry.metrics());
  } catch (error) {
    console.error(error);
    response.writeHead(500).end();
  }
});

server.listen(env.PORT);

process.once("SIGTERM", () => {
  server.close();
});
