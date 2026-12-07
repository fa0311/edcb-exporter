import { XMLParser } from "fast-xml-parser";
import { z } from "zod";

const RecInfoSchema = z.object({
  ID: z.coerce.number().int(),
  title: z.string(),
  service_name: z.string(),
  startDate: z.string().regex(/^\d{4}\/\d{2}\/\d{2}$/),
  startTime: z.iso.time({ precision: 0 }),
  duration: z.coerce.number().int(),
  recStatus: z.coerce.number().int(),
  comment: z.string(),
});

const RecInfoListSchema = z.object({
  entry: z.object({
    // 1 件もないときは <items> が空要素になり、空文字列として読まれる
    items: z.union([z.literal(""), z.object({ recinfo: z.array(RecInfoSchema) })]),
  }),
});

export type RecInfo = z.infer<typeof RecInfoSchema>;

// 番組名が数字だけでも文字列のまま読む。数値への変換は schema に任せる
const parser = new XMLParser({
  parseTagValue: false,
  isArray: (name) => name === "recinfo",
});

// EDCB の /api/EnumRecInfo の応答(録画結果の一覧)を読む
export const parseRecInfoList = (xml: string) => {
  const { items } = RecInfoListSchema.parse(parser.parse(xml)).entry;
  return items === "" ? [] : items.recinfo;
};
