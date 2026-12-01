package telegram.files.repository.impl;

import io.vertx.core.Vertx;
import io.vertx.jdbcclient.JDBCConnectOptions;
import io.vertx.jdbcclient.JDBCPool;
import io.vertx.junit5.VertxExtension;
import io.vertx.junit5.VertxTestContext;
import io.vertx.sqlclient.Pool;
import io.vertx.sqlclient.PoolOptions;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import telegram.files.repository.SettingKey;
import telegram.files.repository.SettingRecord;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@ExtendWith(VertxExtension.class)
class SettingRepositoryImplTest {

    private Pool pool;

    private SettingRepositoryImpl repository;

    @BeforeEach
    void setUp(Vertx vertx, VertxTestContext context) {
        pool = JDBCPool.pool(
                vertx,
                new JDBCConnectOptions().setJdbcUrl("jdbc:sqlite::memory:"),
                new PoolOptions().setMaxSize(1)
        );
        repository = new SettingRepositoryImpl(pool);
        pool.query(SettingRecord.SCHEME).execute().onComplete(context.succeedingThenComplete());
    }

    @AfterEach
    void tearDown(VertxTestContext context) {
        pool.close().onComplete(context.succeedingThenComplete());
    }

    @Test
    void createOrUpdateInsertsThenOverwritesValue(VertxTestContext context) {
        repository.createOrUpdate("speedUnits", "bytes")
                .compose(_ -> repository.createOrUpdate("speedUnits", "bits"))
                .compose(_ -> repository.getByKeys(List.of("speedUnits")))
                .onComplete(context.succeeding(records -> context.verify(() -> {
                    assertEquals(1, records.size());
                    assertEquals("bits", records.getFirst().value());
                    context.completeNow();
                })));
    }

    @Test
    void getByKeyConvertsStoredValue(VertxTestContext context) {
        repository.createOrUpdate(SettingKey.autoDownloadLimit.name(), "7")
                .compose(_ -> repository.<Integer>getByKey(SettingKey.autoDownloadLimit))
                .onComplete(context.succeeding(value -> context.verify(() -> {
                    assertEquals(7, value);
                    context.completeNow();
                })));
    }

    @Test
    void getByKeyReturnsDefaultWhenMissing(VertxTestContext context) {
        repository.<Integer>getByKey(SettingKey.avgSpeedInterval)
                .compose(interval -> {
                    context.verify(() -> assertEquals(300, interval));
                    return repository.<String>getByKey(SettingKey.imageLoadSize);
                })
                .onComplete(context.succeeding(value -> context.verify(() -> {
                    assertNull(value);
                    context.completeNow();
                })));
    }

    @Test
    void getByKeysIgnoresBlankAndDuplicateKeys(VertxTestContext context) {
        repository.createOrUpdate("a", "1")
                .compose(_ -> repository.createOrUpdate("b", "2"))
                .compose(_ -> repository.createOrUpdate("c", "3"))
                .compose(_ -> repository.getByKeys(List.of("a", "a", " ", "c", "missing")))
                .onComplete(context.succeeding(records -> context.verify(() -> {
                    assertEquals(2, records.size());
                    assertTrue(records.stream().anyMatch(r -> r.key().equals("a") && r.value().equals("1")));
                    assertTrue(records.stream().anyMatch(r -> r.key().equals("c") && r.value().equals("3")));
                    context.completeNow();
                })));
    }

    @Test
    void getByKeysWithEmptyListReturnsEmptyWithoutQuerying(VertxTestContext context) {
        repository.getByKeys(List.of())
                .compose(empty -> {
                    context.verify(() -> assertTrue(empty.isEmpty()));
                    return repository.getByKeys(null);
                })
                .onComplete(context.succeeding(records -> context.verify(() -> {
                    assertTrue(records.isEmpty());
                    context.completeNow();
                })));
    }
}
