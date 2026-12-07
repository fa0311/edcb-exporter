import { parseRecInfoList } from "./rec-info.js";

// 録画結果を新しい順に取得する。件数を指定しないと EDCB は 200 件を返す
export const fetchRecInfoList = async (url: string) => {
  const response = await fetch(new URL("api/EnumRecInfo", url), { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) {
    throw new Error(`EDCB responded ${response.status} to EnumRecInfo`);
  }
  return parseRecInfoList(await response.text());
};
