# edcb-exporter

A Prometheus exporter that reports recordings [EDCB](https://github.com/xtne6f/EDCB) failed to make, so that Alertmanager can tell you which programme was missed and why.

It reads the recording results from the HTTP server of EpgTimerSrv (`/api/EnumRecInfo`) on every scrape. Nothing is stored.

## Metric

```
edcb_recording_failed{id="1210",title="...",service="...",start="2026-12-06 21:00",reason="チューナー不足のため失敗しました"} 1
```

One series per failed recording, kept until the recording ended `FAILURE_WINDOW_HOURS` ago. `reason` is the message EDCB shows in its recording results.

These end statuses are not failures: recorded (1), cancelled for the next reservation (4), start time changed (6), disabled (8), recorded to a fallback folder (11). Everything else is.

When EDCB cannot be reached the scrape fails with 500, so `up == 0` covers that case.

## Usage

Enable the HTTP server of EpgTimerSrv, then see [example/](example/) for a compose file and an alert rule.

| Variable | Default | |
| --- | --- | --- |
| `EDCB_URL` | (required) | URL of the EpgTimerSrv HTTP server |
| `EDCB_TIME_ZONE` | `Asia/Tokyo` | Time zone of the machine EDCB runs on |
| `FAILURE_WINDOW_HOURS` | `24` | How long a failure stays reported |
| `PORT` | `9112` | Port to serve `/metrics` on |

## Development

```sh
pnpm install
cp .env.example .env
pnpm dev
pnpm test
```
