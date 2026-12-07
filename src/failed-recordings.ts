import type { RecInfo } from "./rec-info.js";

// EDCB の REC_END_STATUS のうち、録画できたものと、利用者や番組側の都合で録画しなかったもの。
// 1: 録画終了、4: 次の予約開始のためにキャンセル、6: 開始時間が変更された、8: 無効扱い、11: 録画終了(別フォルダへ保存)
const notFailed = [1, 4, 6, 8, 11];

type FailedRecordingsOptions = {
  timeZone: string;
  window: Temporal.Duration;
  now: Temporal.Instant;
};

// 終了時刻が直近 window に収まる、失敗した録画
export const failedRecordings = (recInfos: RecInfo[], { timeZone, window, now }: FailedRecordingsOptions) =>
  recInfos.flatMap((recInfo) => {
    const start = Temporal.PlainDate.from(recInfo.startDate.replaceAll("/", "-")).toZonedDateTime({
      timeZone,
      plainTime: recInfo.startTime,
    });
    const end = start.add({ seconds: recInfo.duration }).toInstant();
    const recent = Temporal.Instant.compare(end, now.subtract(window)) > 0;

    return recent && !notFailed.includes(recInfo.recStatus)
      ? [
          {
            id: recInfo.ID,
            title: recInfo.title,
            service: recInfo.service_name,
            start: start.toPlainDateTime().toString({ smallestUnit: "minute" }).replace("T", " "),
            reason: recInfo.comment,
          },
        ]
      : [];
  });
