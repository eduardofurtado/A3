package telegram.files.share;

import io.vertx.core.json.JsonObject;
import org.junit.jupiter.api.Test;
import telegram.files.share.security.AesGcmSecretStore;

import javax.crypto.spec.SecretKeySpec;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class SecretJsonCodecTest {

    private final SecretJsonCodec codec = new SecretJsonCodec(new AesGcmSecretStore(
            Map.of(1, new SecretKeySpec(new byte[32], "AES")), 1));

    @Test
    void encryptsAndDecryptsJsonRoundTrip() {
        JsonObject secret = new JsonObject().put("password", "s3cr3t").put("port", 8080);

        String encrypted = codec.encrypt(secret);

        assertEquals(secret, codec.decrypt(encrypted));
    }

    @Test
    void encryptedPayloadDoesNotLeakPlaintext() {
        String encrypted = codec.encrypt(new JsonObject().put("password", "s3cr3t"));

        assertFalse(encrypted.contains("s3cr3t"));
        assertFalse(encrypted.contains("password"));
        JsonObject envelope = new JsonObject(encrypted);
        assertEquals(1, envelope.getInteger("keyVersion"));
        assertNotNull(envelope.getString("iv"));
        assertNotNull(envelope.getString("ciphertext"));
    }

    @Test
    void sameInputProducesDifferentCiphertextsBecauseOfRandomIv() {
        JsonObject secret = new JsonObject().put("k", "v");

        assertNotEquals(codec.encrypt(secret), codec.encrypt(secret));
    }

    @Test
    void tamperedCiphertextIsRejected() {
        JsonObject envelope = new JsonObject(codec.encrypt(new JsonObject().put("k", "v")));
        String ciphertext = envelope.getString("ciphertext");
        char first = ciphertext.charAt(0);
        envelope.put("ciphertext", (first == 'A' ? 'B' : 'A') + ciphertext.substring(1));

        assertThrows(RuntimeException.class, () -> codec.decrypt(envelope.encode()));
    }

    @Test
    void constructorRequiresSecretStore() {
        assertThrows(NullPointerException.class, () -> new SecretJsonCodec(null));
    }
}
