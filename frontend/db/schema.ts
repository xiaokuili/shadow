import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

// materials: 学习素材
export const materials = sqliteTable("materials", {
    id: text().primaryKey(), // 例如 youtube_1758551748379（目录名）
    title: text(),
    type: text({ length: 32 }).notNull(), // youtube/bilibili
    lang: text({ length: 8 }), // en
    directory: text().notNull(),
    videoFile: text(),
    transcriptFiles: text(), // JSON 字符串数组
    createdAt: integer().notNull(),
    updatedAt: integer().notNull(),
});

// practices: 练习对象（按句）
export const practices = sqliteTable("practices", {
    id: text().primaryKey(), // `${materialId}-${sentenceIndex}` 或 uuid
    materialId: text().notNull(),
    sentenceIndex: integer().notNull(),
    readings: text(), // JSON 数组: { id, createdAt, audioUrl, notes }
    createdAt: integer().notNull(),
    updatedAt: integer().notNull(),
});