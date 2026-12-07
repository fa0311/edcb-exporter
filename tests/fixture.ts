import type { RecInfo } from "../src/rec-info.js";

export const recInfo = (overrides: Partial<RecInfo>): RecInfo => ({
  ID: 1,
  title: "番組",
  service_name: "NHK総合1・東京",
  startDate: "2026/12/06",
  startTime: "21:00:00",
  duration: 3000,
  recStatus: 1,
  comment: "録画終了",
  ...overrides,
});
