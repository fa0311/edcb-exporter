import { describe, expect, it } from "vitest";
import { parseRecInfoList } from "../src/rec-info.js";
import { recInfo } from "./fixture.js";

const xml = (items: string) =>
  `<?xml version="1.0" encoding="UTF-8" ?>\n<entry><total>2</total><index>0</index><count>2</count><items>\n${items}</items></entry>`;

const item = (id: number, title: string, recStatus: number, comment: string) =>
  `<recinfo><ID>${id}</ID><recFilePath></recFilePath><title>${title}</title><ONID>32736</ONID><TSID>32736</TSID><SID>1024</SID><eventID>26473</eventID><service_name>NHK総合1・東京</service_name><startDate>2026/12/06</startDate><startTime>21:00:00</startTime><startDayOfWeek>0</startDayOfWeek><duration>3000</duration><drops>0</drops><scrambles>0</scrambles><recStatus>${recStatus}</recStatus><comment>${comment}</comment><programInfo></programInfo><errInfo></errInfo><protect>0</protect></recinfo>\n`;

describe("parseRecInfoList", () => {
  it("reads every recording", () => {
    const list = parseRecInfoList(
      xml(item(2, "A&amp;B", 7, "チューナー不足のため失敗しました") + item(1, "番組", 1, "録画終了")),
    );

    expect(list).toEqual([
      recInfo({ ID: 2, title: "A&B", recStatus: 7, comment: "チューナー不足のため失敗しました" }),
      recInfo({ ID: 1 }),
    ]);
  });

  it("reads a single recording as a list", () => {
    expect(parseRecInfoList(xml(item(1, "番組", 1, "録画終了")))).toEqual([recInfo({ ID: 1 })]);
  });

  it("keeps a numeric title as text", () => {
    expect(parseRecInfoList(xml(item(1, "24", 1, "録画終了")))).toEqual([recInfo({ ID: 1, title: "24" })]);
  });

  it("reads an empty list", () => {
    expect(parseRecInfoList(xml(""))).toEqual([]);
  });

  it("rejects a response that is not a recording list", () => {
    expect(() => parseRecInfoList("<html></html>")).toThrow();
  });
});
