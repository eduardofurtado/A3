package telegram.files.repository.impl;

import io.vertx.core.Future;
import io.vertx.core.Vertx;
import io.vertx.jdbcclient.JDBCConnectOptions;
import io.vertx.jdbcclient.JDBCPool;
import io.vertx.junit5.VertxExtension;
import io.vertx.junit5.VertxTestContext;
import io.vertx.sqlclient.Pool;
import io.vertx.sqlclient.PoolOptions;
import io.vertx.sqlclient.Tuple;
import org.jooq.lambda.tuple.Tuple3;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import telegram.files.repository.FileRecord;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Characterization tests for {@link FileRepositoryImpl#getFiles(long, Map)}.
 * They pin the query-building behaviour so the method can be refactored safely.
 */
@ExtendWith(VertxExtension.class)
class FileRepositoryImplGetFilesTest {

    private static final long CHAT_A = -100L;
    private static final long CHAT_B = -200L;
    private static final long MB = 1024L * 1024;

    private Pool pool;

    private FileRepositoryImpl repository;

    private static long epochSecond(LocalDate day) {
        return day.atTime(LocalTime.NOON).atZone(ZoneId.systemDefault()).toEpochSecond();
    }

    private static long epochMilli(LocalDate day) {
        return epochSecond(day) * 1000;
    }

    @BeforeEach
    void setUp(Vertx vertx, VertxTestContext context) {
        pool = JDBCPool.pool(
                vertx,
                new JDBCConnectOptions().setJdbcUrl("jdbc:sqlite::memory:"),
                new PoolOptions().setMaxSize(1)
        );
        repository = new FileRepositoryImpl(pool);
        LocalDate jan10 = LocalDate.of(2026, 1, 10);
        LocalDate feb20 = LocalDate.of(2026, 2, 20);

        // id, uniqueId, chat, message, type, size, fileName, caption, download, transfer, date, completion, tags, thread, reactions
        List<Tuple> rows = List.of(
                row(1, "u1", CHAT_A, 10, "video", 100 * MB, "holiday.mp4", "Beach trip", "completed", "completed",
                        epochSecond(jan10), epochMilli(jan10), "travel,family", 0, 5),
                row(2, "u2", CHAT_A, 20, "photo", 2 * MB, "cat.jpg", "My cat", "idle", "idle",
                        epochSecond(feb20), null, "pets", 0, 1),
                row(3, "u3", CHAT_A, 30, "file", 10 * MB, "report.pdf", "Quarterly report", "downloading", "idle",
                        epochSecond(feb20), null, null, 7, 9),
                row(4, "u4", CHAT_B, 40, "audio", 5 * MB, "song.mp3", "A song", "completed", "idle",
                        epochSecond(jan10), epochMilli(feb20), "music", 0, 3),
                row(5, "u5", CHAT_A, 50, "thumbnail", 1, "thumb.jpg", "thumb", "completed", "idle",
                        epochSecond(jan10), null, null, 0, 0)
        );
        pool.query(FileRecord.SCHEME).execute()
                .compose(_ -> pool.preparedQuery("""
                        INSERT INTO file_record(id, unique_id, telegram_id, chat_id, message_id, media_album_id, size,
                            downloaded_size, type, file_name, caption, download_status, transfer_status, date,
                            completion_date, tags, thread_chat_id, message_thread_id, reaction_count, has_sensitive_content,
                            start_date)
                        VALUES (?, ?, 1, ?, ?, 0, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, false, 0)
                        """).executeBatch(rows))
                .onComplete(context.succeedingThenComplete());
    }

    private static Tuple row(int id, String uniqueId, long chatId, long messageId, String type, long size,
                             String fileName, String caption, String download, String transfer, long date,
                             Long completion, String tags, long threadId, long reactions) {
        return Tuple.tuple(List.of())
                .addInteger(id).addString(uniqueId).addLong(chatId).addLong(messageId).addLong(size)
                .addString(type).addString(fileName).addString(caption).addString(download).addString(transfer)
                .addLong(date).addLong(completion).addString(tags).addLong(threadId).addLong(reactions);
    }

    @AfterEach
    void tearDown(VertxTestContext context) {
        pool.close().onComplete(context.succeedingThenComplete());
    }

    private Future<Tuple3<List<FileRecord>, Long, Long>> query(long chatId, String... keyValues) {
        Map<String, String> filter = new HashMap<>();
        for (int i = 0; i < keyValues.length; i += 2) {
            filter.put(keyValues[i], keyValues[i + 1]);
        }
        return repository.getFiles(chatId, filter);
    }

    private static List<String> ids(Tuple3<List<FileRecord>, Long, Long> result) {
        return result.v1.stream().map(FileRecord::uniqueId).toList();
    }

    private void expect(VertxTestContext context, Future<Tuple3<List<FileRecord>, Long, Long>> future,
                        List<String> expectedIds, long expectedTotal) {
        future.onComplete(context.succeeding(result -> context.verify(() -> {
            assertEquals(expectedIds, ids(result));
            assertEquals(expectedTotal, result.v3);
            context.completeNow();
        })));
    }

    @Test
    void returnsAllNonThumbnailFilesNewestFirstWhenChatIsZero(VertxTestContext context) {
        expect(context, query(0), List.of("u4", "u3", "u2", "u1"), 4);
    }

    @Test
    void filtersByChat(VertxTestContext context) {
        expect(context, query(CHAT_A), List.of("u3", "u2", "u1"), 3);
    }

    @Test
    void searchesFileNameAndCaption(VertxTestContext context) {
        query(0, "search", "report")
                .compose(byName -> {
                    context.verify(() -> assertEquals(List.of("u3"), ids(byName)));
                    return query(0, "search", "beach");
                })
                .onComplete(context.succeeding(byCaption -> context.verify(() -> {
                    assertEquals(List.of("u1"), ids(byCaption));
                    context.completeNow();
                })));
    }

    @Test
    void mediaTypeMeansPhotoOrVideoAndAllMeansNoTypeFilter(VertxTestContext context) {
        query(0, "type", "media")
                .compose(media -> {
                    context.verify(() -> assertEquals(List.of("u2", "u1"), ids(media)));
                    return query(0, "type", "audio");
                })
                .compose(audio -> {
                    context.verify(() -> assertEquals(List.of("u4"), ids(audio)));
                    return query(0, "type", "all");
                })
                .onComplete(context.succeeding(all -> context.verify(() -> {
                    assertEquals(4, all.v1.size());
                    context.completeNow();
                })));
    }

    @Test
    void filtersByDownloadAndTransferStatus(VertxTestContext context) {
        query(0, "downloadStatus", "completed")
                .compose(completed -> {
                    context.verify(() -> assertEquals(List.of("u4", "u1"), ids(completed)));
                    return query(0, "downloadStatus", "completed", "transferStatus", "completed");
                })
                .onComplete(context.succeeding(transferred -> context.verify(() -> {
                    assertEquals(List.of("u1"), ids(transferred));
                    context.completeNow();
                })));
    }

    @Test
    void tagsMatchAnyAndBlankTagsAreIgnored(VertxTestContext context) {
        expect(context, query(0, "tags", "pets,,music"), List.of("u4", "u2"), 2);
    }

    @Test
    void filtersByMessageThread(VertxTestContext context) {
        expect(context, query(0, "messageThreadId", "7"), List.of("u3"), 1);
    }

    @Test
    void sentDateRangeUsesMessageDateInSeconds(VertxTestContext context) {
        expect(context, query(0, "dateType", "sent", "dateRange", "2026-01-01,2026-01-31"),
                List.of("u4", "u1"), 2);
    }

    @Test
    void completedDateRangeUsesCompletionDateInMillis(VertxTestContext context) {
        expect(context, query(0, "dateType", "completed", "dateRange", "2026-02-01,2026-02-28"),
                List.of("u4"), 1);
    }

    @Test
    void ignoresMalformedDateRange(VertxTestContext context) {
        expect(context, query(0, "dateType", "sent", "dateRange", "2026-01-01"),
                List.of("u4", "u3", "u2", "u1"), 4);
    }

    @Test
    void sizeRangeIsConvertedFromUnit(VertxTestContext context) {
        expect(context, query(0, "sizeRange", "3,50", "sizeUnit", "MB"), List.of("u4", "u3"), 2);
    }

    @Test
    void sortsBySupportedColumnAndIgnoresUnsupportedSort(VertxTestContext context) {
        query(0, "sort", "size", "order", "asc")
                .compose(bySize -> {
                    context.verify(() -> assertEquals(List.of("u2", "u4", "u3", "u1"), ids(bySize)));
                    return query(0, "sort", "file_name; DROP TABLE file_record", "order", "asc");
                })
                .onComplete(context.succeeding(ignored -> context.verify(() -> {
                    assertEquals(List.of("u4", "u3", "u2", "u1"), ids(ignored));
                    context.completeNow();
                })));
    }

    @Test
    void completionDateSortSkipsFilesWithoutCompletionDate(VertxTestContext context) {
        expect(context, query(0, "sort", "completion_date", "order", "desc"), List.of("u4", "u1"), 2);
    }

    @Test
    void paginatesByMessageIdAndKeepsTotalCount(VertxTestContext context) {
        query(0, "limit", "2")
                .compose(first -> {
                    context.verify(() -> {
                        assertEquals(List.of("u4", "u3"), ids(first));
                        assertEquals(30L, first.v2);
                        assertEquals(4L, first.v3);
                    });
                    return query(0, "limit", "2", "fromMessageId", String.valueOf(first.v2));
                })
                .onComplete(context.succeeding(second -> context.verify(() -> {
                    assertEquals(List.of("u2", "u1"), ids(second));
                    assertEquals(10L, second.v2);
                    assertEquals(4L, second.v3);
                    context.completeNow();
                })));
    }

    @Test
    void paginatesWithCustomSortUsingSortFieldCursor(VertxTestContext context) {
        query(0, "sort", "reaction_count", "order", "desc", "limit", "2")
                .compose(first -> {
                    context.verify(() -> assertEquals(List.of("u3", "u1"), ids(first)));
                    return query(0, "sort", "reaction_count", "order", "desc", "limit", "2",
                            "fromMessageId", "10", "fromSortField", "5");
                })
                .onComplete(context.succeeding(second -> context.verify(() -> {
                    assertEquals(List.of("u4", "u2"), ids(second));
                    context.completeNow();
                })));
    }

    @Test
    void returnsZeroCursorWhenNothingMatches(VertxTestContext context) {
        query(0, "search", "does-not-exist").onComplete(context.succeeding(result -> context.verify(() -> {
            assertTrue(result.v1.isEmpty());
            assertEquals(0L, result.v2);
            assertEquals(0L, result.v3);
            context.completeNow();
        })));
    }
}
