package telegram.files.share;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Characterization tests for {@link ShareConfiguration#isPrivateHost(String)}: the platform URL must never point to
 * loopback, private, link-local, multicast or other reserved networks (SSRF protection).
 */
class ShareConfigurationPrivateHostTest {

    @ParameterizedTest
    @ValueSource(strings = {
            "localhost", "LOCALHOST", "api.localhost", "printer.local", "db.internal",
            "::", "::1", "[::1]", "fc00::1", "fd12:3456::1", "fe80::1", "feb0::1", "::ffff:8.8.8.8",
            "0.0.0.0", "10.1.2.3", "127.0.0.1", "224.0.0.1", "255.255.255.255",
            "100.64.0.1", "100.127.255.255", "169.254.1.1", "172.16.0.1", "172.31.255.255",
            "192.0.0.8", "192.168.1.10", "198.18.0.1", "198.19.255.255",
            "300.1.1.1", "1.2.3.999"
    })
    void rejectsPrivateLoopbackAndReservedHosts(String host) {
        assertTrue(ShareConfiguration.isPrivateHost(host), host);
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "seed.example.com", "8.8.8.8", "1.1.1.1", "100.63.255.255", "100.128.0.1",
            "169.253.1.1", "172.15.0.1", "172.32.0.1", "192.1.0.1", "192.169.0.1", "198.17.0.1", "198.20.0.1",
            "223.255.255.255", "2001:4860:4860::8888", "fec0::1", "1.2.3", "localhost.example.com"
    })
    void acceptsPublicHosts(String host) {
        assertFalse(ShareConfiguration.isPrivateHost(host), host);
    }
}
