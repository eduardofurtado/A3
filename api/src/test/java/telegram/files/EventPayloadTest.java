package telegram.files;

import org.junit.jupiter.api.Test;
import telegram.files.share.BootstrapExecutionException;

import java.io.IOException;

import static org.junit.jupiter.api.Assertions.*;

class EventPayloadTest {

    @Test
    void buildWithoutCodeSetsTypeDataAndCurrentTimestamp() {
        long before = System.currentTimeMillis();

        EventPayload payload = EventPayload.build(EventPayload.TYPE_FILE, "data");

        assertEquals(EventPayload.TYPE_FILE, payload.type());
        assertNull(payload.code());
        assertEquals("data", payload.data());
        assertTrue(payload.timestamp() >= before && payload.timestamp() <= System.currentTimeMillis());
    }

    @Test
    void buildWithCodeKeepsCode() {
        EventPayload payload = EventPayload.build(EventPayload.TYPE_ERROR, "E_FAIL", null);

        assertEquals(-1, payload.type());
        assertEquals("E_FAIL", payload.code());
        assertNull(payload.data());
    }

    @Test
    void eventTypesAreDistinct() {
        int[] types = {
                EventPayload.TYPE_ERROR, EventPayload.TYPE_AUTHORIZATION, EventPayload.TYPE_METHOD_RESULT,
                EventPayload.TYPE_FILE, EventPayload.TYPE_FILE_DOWNLOAD, EventPayload.TYPE_FILE_STATUS,
                EventPayload.TYPE_CONNECTION
        };
        assertEquals(types.length, java.util.Arrays.stream(types).distinct().count());
    }

    @Test
    void buildInfoExposesNonBlankVersion() {
        assertNotNull(BuildInfo.VERSION);
        assertFalse(BuildInfo.VERSION.isBlank());
        assertFalse(BuildInfo.VERSION.contains("$"));
    }

    @Test
    void bootstrapExecutionExceptionCarriesErrorCodeRetryFlagAndCause() {
        IOException cause = new IOException("io");
        BootstrapExecutionException withCause =
                new BootstrapExecutionException("NETWORK", true, "failed", cause);
        BootstrapExecutionException withoutCause =
                new BootstrapExecutionException("INVALID", false, "bad");

        assertEquals("NETWORK", withCause.errorCode());
        assertTrue(withCause.retryable());
        assertSame(cause, withCause.getCause());
        assertEquals("failed", withCause.getMessage());
        assertEquals("INVALID", withoutCause.errorCode());
        assertFalse(withoutCause.retryable());
        assertNull(withoutCause.getCause());
    }
}
