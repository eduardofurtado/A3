package telegram.files;

import io.vertx.core.Future;
import org.drinkless.tdlib.TdApi;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import telegram.files.repository.FileRepository;
import telegram.files.repository.TelegramRecord;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

/**
 * Regression test: DELETE requests may identify a file only by uniqueId (fileId omitted).
 * Previously {@code new TdApi.GetFile(null)} unboxed null and threw a NullPointerException.
 */
class TelegramVerticleRemoveFileTest {

    private FileRepository previousRepository;

    private ScriptedTelegramGateway gateway;

    private TelegramVerticle verticle;

    @BeforeEach
    void setUp() {
        previousRepository = DataVerticle.fileRepository;
        FileRepository repository = mock(FileRepository.class);
        when(repository.getByUniqueId("missing")).thenReturn(Future.succeededFuture(null));
        DataVerticle.fileRepository = repository;

        gateway = new ScriptedTelegramGateway(_ -> new TdApi.Ok());
        verticle = new TelegramVerticle(new TelegramRecord(42L, "test", "/tmp/account-fixture", null), () -> gateway);
        verticle.initializeTelegramGateway();
    }

    @AfterEach
    void tearDown() {
        DataVerticle.fileRepository = previousRepository;
    }

    @Test
    void removeByUniqueIdOnlyDoesNotThrowAndSkipsTdlibLookup() {
        Future<Void> result = assertDoesNotThrow(() -> verticle.removeFile(null, "missing"));

        assertTrue(result.failed());
        assertEquals("File not found", result.cause().getMessage());
        assertTrue(gateway.requests().isEmpty(), "GetFile must not be sent without a file id");
    }
}
