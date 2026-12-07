import { describe, expect, it } from "vitest";
import { failedRecordings } from "../src/failed-recordings.js";
import { recInfo } from "./fixture.js";

const options = {
  timeZone: "Asia/Tokyo",
  window: Temporal.Duration.from({ hours: 24 }),
  // 2026-12-07 21:50 JST。fixture の録画は 12-06 21:00 から 50 分間
  now: Temporal.Instant.from("2026-12-07T12:50:00Z"),
};

describe("failedRecordings", () => {
  it("reports a failed recording with its reason", () => {
    const failures = failedRecordings(
      [recInfo({ ID: 7, recStatus: 7, comment: "チューナー不足のため失敗しました", startTime: "21:01:00" })],
      options,
    );

    expect(failures).toEqual([
      {
        id: 7,
        title: "番組",
        service: "NHK総合1・東京",
        start: "2026-12-06 21:01",
        reason: "チューナー不足のため失敗しました",
      },
    ]);
  });

  it.each([1, 4, 6, 8, 11])("ignores status %i", (recStatus) => {
    expect(failedRecordings([recInfo({ recStatus, startTime: "21:01:00" })], options)).toEqual([]);
  });

  it.each([2, 3, 5, 7, 9, 10, 12, 13, 14, 15, 99])("reports status %i", (recStatus) => {
    expect(failedRecordings([recInfo({ recStatus, startTime: "21:01:00" })], options)).toHaveLength(1);
  });

  it("drops a failure once it ended a window ago", () => {
    expect(failedRecordings([recInfo({ recStatus: 7 })], options)).toEqual([]);
  });
});
