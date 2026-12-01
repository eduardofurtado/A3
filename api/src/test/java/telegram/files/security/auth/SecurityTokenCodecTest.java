package telegram.files.security.auth;

import org.junit.jupiter.api.Test;

import java.util.Base64;
import java.util.HashSet;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class SecurityTokenCodecTest {

    @Test
    void randomTokenRejectsTokensShorterThan128Bits() {
        assertThrows(IllegalArgumentException.class, () -> SecurityTokenCodec.randomToken(15));
        assertThrows(IllegalArgumentException.class, () -> SecurityTokenCodec.randomToken(0));
    }

    @Test
    void randomTokenIsUrlSafeWithoutPaddingAndHasRequestedEntropy() {
        String token = SecurityTokenCodec.randomToken(32);

        assertFalse(token.contains("="));
        assertFalse(token.contains("+"));
        assertFalse(token.contains("/"));
        assertEquals(32, Base64.getUrlDecoder().decode(token).length);
    }

    @Test
    void randomTokensAreUnique() {
        Set<String> tokens = new HashSet<>();
        for (int i = 0; i < 1_000; i++) {
            tokens.add(SecurityTokenCodec.randomToken(16));
        }
        assertEquals(1_000, tokens.size());
    }

    @Test
    void digestIsDeterministicSha256Hex() {
        // SHA-256("abc") known test vector
        assertEquals(
                "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
                SecurityTokenCodec.digest("abc")
        );
        assertEquals(SecurityTokenCodec.digest("token"), SecurityTokenCodec.digest("token"));
        assertNotEquals(SecurityTokenCodec.digest("token"), SecurityTokenCodec.digest("Token"));
    }

    @Test
    void digestOfBlankOrNullIsEmpty() {
        assertEquals("", SecurityTokenCodec.digest(null));
        assertEquals("", SecurityTokenCodec.digest(""));
        assertEquals("", SecurityTokenCodec.digest("   "));
    }

    @Test
    void matchesAcceptsOnlyTheOriginalToken() {
        String token = SecurityTokenCodec.randomToken(32);
        String digest = SecurityTokenCodec.digest(token);

        assertTrue(SecurityTokenCodec.matches(token, digest));
        assertFalse(SecurityTokenCodec.matches(token + "x", digest));
        assertFalse(SecurityTokenCodec.matches(null, digest));
        assertFalse(SecurityTokenCodec.matches(token, null));
    }
}
