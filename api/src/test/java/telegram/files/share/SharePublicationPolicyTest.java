package telegram.files.share;

import io.vertx.core.json.JsonArray;
import io.vertx.core.json.JsonObject;
import org.junit.jupiter.api.Test;
import telegram.files.repository.FileRecord;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class SharePublicationPolicyTest {

    private static final long MB = 1024L * 1024;

    private static FileRecord file(String type, String mimeType, long size) {
        return new FileRecord(
                1, "unique", 1L, 2L, 3L, 0L, 0, false,
                size, 0L, type, mimeType, "file.bin", null, null, null, null, null,
                "completed", "idle", 0L, null, null, 0L, 0L, 0L
        );
    }

    @Test
    void defaultsDenyPhotosAndThumbnails() {
        SharePublicationPolicy policy = SharePublicationPolicy.defaults();

        IllegalArgumentException photo = assertThrows(IllegalArgumentException.class,
                () -> policy.requireShareable(file("photo", "image/jpeg", 100 * MB)));
        assertEquals("File type is not shareable", photo.getMessage());
        assertThrows(IllegalArgumentException.class,
                () -> policy.requireShareable(file("thumbnail", "image/jpeg", 100 * MB)));
    }

    @Test
    void defaultsDenyFilesSmallerThan50MbAndAllowFrom50Mb() {
        SharePublicationPolicy policy = SharePublicationPolicy.defaults();

        IllegalArgumentException small = assertThrows(IllegalArgumentException.class,
                () -> policy.requireShareable(file("video", "video/mp4", 50 * MB - 1)));
        assertEquals("File is smaller than the minimum share size", small.getMessage());
        assertDoesNotThrow(() -> policy.requireShareable(file("video", "video/mp4", 50 * MB)));
    }

    @Test
    void requireShareableRejectsMissingFile() {
        assertThrows(IllegalArgumentException.class,
                () -> SharePublicationPolicy.defaults().requireShareable(null));
    }

    @Test
    void categoryIsDerivedFromFileTypeOrFallsBackToDefault() {
        SharePublicationPolicy policy = SharePublicationPolicy.defaults();

        assertEquals("video", policy.categoryFor(file("video", "video/mp4", 0), null));
        assertEquals("audio", policy.categoryFor(file("AUDIO", "audio/mp3", 0), ""));
        assertEquals("file", policy.categoryFor(file("unknown", null, 0), null));
    }

    @Test
    void requestedCategoryIsNormalizedAndValidated() {
        SharePublicationPolicy policy = SharePublicationPolicy.defaults();

        assertEquals("archive", policy.categoryFor(file("file", null, 0), "  Archive "));
        assertThrows(IllegalArgumentException.class,
                () -> policy.categoryFor(file("file", null, 0), "movies"));
    }

    @Test
    void fromNullOrEmptyJsonReturnsDefaults() {
        assertEquals(SharePublicationPolicy.defaults(), SharePublicationPolicy.from(null));
        assertEquals(SharePublicationPolicy.defaults(), SharePublicationPolicy.from(new JsonObject()));
    }

    @Test
    void jsonRoundTripPreservesPolicy() {
        SharePublicationPolicy policy = SharePublicationPolicy.defaults();

        SharePublicationPolicy restored = SharePublicationPolicy.from(policy.toJson());

        assertEquals(policy.defaultDecision(), restored.defaultDecision());
        assertEquals(policy.defaultCategoryId(), restored.defaultCategoryId());
        assertEquals(policy.categoryIds(), restored.categoryIds());
        assertEquals(policy.shareRules(), restored.shareRules());
    }

    @Test
    void customRulesMatchOnMimePrefixAndFirstMatchWins() {
        JsonObject json = new JsonObject()
                .put("defaultDecision", "deny")
                .put("categories", new JsonArray().add(new JsonObject().put("id", "Media")))
                .put("shareRules", new JsonArray()
                        .add(new JsonObject()
                                .put("id", "allow-video")
                                .put("decision", "allow")
                                .put("match", new JsonObject()
                                        .put("mimeTypePrefixes", new JsonArray().add("video/"))))
                        .add(new JsonObject()
                                .put("id", "deny-all-video")
                                .put("decision", "DENY")
                                .put("match", new JsonObject()
                                        .put("fileTypes", new JsonArray().add("video")))));

        SharePublicationPolicy policy = SharePublicationPolicy.from(json);

        assertEquals("DENY", policy.defaultDecision());
        assertEquals("media", policy.defaultCategoryId());
        assertDoesNotThrow(() -> policy.requireShareable(file("video", "video/mp4", 1)));
        IllegalArgumentException denied = assertThrows(IllegalArgumentException.class,
                () -> policy.requireShareable(file("audio", "audio/mp3", 1)));
        assertEquals("File is not shareable", denied.getMessage());
    }

    @Test
    void invalidPolicyJsonIsRejected() {
        assertThrows(IllegalArgumentException.class, () -> SharePublicationPolicy.from(
                new JsonObject().put("defaultDecision", "MAYBE")));
        assertThrows(IllegalArgumentException.class, () -> SharePublicationPolicy.from(
                new JsonObject().put("categories", new JsonArray())));
        assertThrows(IllegalArgumentException.class, () -> SharePublicationPolicy.from(
                new JsonObject().put("defaultCategoryId", "missing")));
        assertThrows(IllegalArgumentException.class, () -> SharePublicationPolicy.from(
                new JsonObject().put("shareRules", new JsonArray().add(new JsonObject().put("decision", "ALLOW")))));
        assertThrows(IllegalArgumentException.class, () -> SharePublicationPolicy.from(
                new JsonObject().put("categories", new JsonArray().add(new JsonObject()
                        .put("id", "x")
                        .put("defaultForFileTypes", new JsonArray().add(" ")))))) ;
    }

    @Test
    void categoryIdsListsConfiguredCategoriesInOrder() {
        assertEquals(
                List.of("file", "video", "audio", "archive", "document", "other"),
                SharePublicationPolicy.defaults().categoryIds()
        );
    }
}
