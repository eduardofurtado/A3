package telegram.files.share;

import java.net.URI;
import java.nio.file.Path;
import java.time.Duration;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

public record ShareConfiguration(
        boolean enabled,
        URI platformUri,
        Path sharedRoot,
        int concurrency,
        Duration requestTimeout,
        int maxRetries,
        boolean allowLocalPlatform
) {

    public ShareConfiguration {
        if (enabled) {
            if (!isAllowedPlatformOrigin(platformUri, allowLocalPlatform)) {
                throw new IllegalArgumentException(
                        "SEED_PLATFORM_URL must be a public HTTPS origin; development may use a loopback HTTP origin"
                );
            }
        }
        if (sharedRoot == null || !sharedRoot.isAbsolute()) {
            throw new IllegalArgumentException("SHARED_ROOT must resolve to an absolute path");
        }
        if (concurrency < 1 || concurrency > 64) {
            throw new IllegalArgumentException("SHARE_CONCURRENCY must be between 1 and 64");
        }
        if (requestTimeout == null || requestTimeout.isNegative() || requestTimeout.isZero()
            || requestTimeout.compareTo(Duration.ofMinutes(5)) > 0) {
            throw new IllegalArgumentException("SHARE_REQUEST_TIMEOUT_SECONDS must be between 1 and 300");
        }
        if (maxRetries < 0 || maxRetries > 20) {
            throw new IllegalArgumentException("SHARE_MAX_RETRIES must be between 0 and 20");
        }
        sharedRoot = sharedRoot.toAbsolutePath().normalize();
    }

    public static ShareConfiguration from(
            Map<String, String> environment,
            Path appRoot,
            Path telegramRoot
    ) {
        if (appRoot == null || telegramRoot == null) {
            throw new IllegalArgumentException("Application and Telegram roots are required");
        }
        boolean enabled = Boolean.parseBoolean(environment.getOrDefault("SHARE_ENABLED", "false"));
        String appEnvironment = environment.getOrDefault("APP_ENV", "prod").toLowerCase(Locale.ROOT);
        boolean allowLocalPlatform = switch (appEnvironment) {
            case "dev", "development", "local", "test" -> true;
            default -> false;
        };
        String rawPlatformUrl = environment.get("SEED_PLATFORM_URL");
        URI platformUri = rawPlatformUrl == null || rawPlatformUrl.isBlank() ? null : URI.create(rawPlatformUrl);
        Path sharedRoot = Path.of(environment.getOrDefault(
                "SHARED_ROOT",
                appRoot.resolve("shared").toString()
        )).toAbsolutePath().normalize();
        Path normalizedTelegramRoot = telegramRoot.toAbsolutePath().normalize();
        if (sharedRoot.startsWith(normalizedTelegramRoot)
            || normalizedTelegramRoot.startsWith(sharedRoot)) {
            throw new IllegalArgumentException("SHARED_ROOT must not overlap the Telegram account root");
        }

        return new ShareConfiguration(
                enabled,
                platformUri,
                sharedRoot,
                parseInteger(environment, "SHARE_CONCURRENCY", 2),
                Duration.ofSeconds(parseInteger(environment, "SHARE_REQUEST_TIMEOUT_SECONDS", 30)),
                parseInteger(environment, "SHARE_MAX_RETRIES", 5),
                allowLocalPlatform
        );
    }

    private static boolean isAllowedPlatformOrigin(URI platformUri, boolean allowLocalPlatform) {
        if (platformUri == null || platformUri.getHost() == null || platformUri.getUserInfo() != null
            || (platformUri.getPath() != null && !platformUri.getPath().isEmpty()
                && !"/".equals(platformUri.getPath()))
            || platformUri.getQuery() != null || platformUri.getFragment() != null) {
            return false;
        }
        boolean publicHttps = "https".equalsIgnoreCase(platformUri.getScheme())
                              && (platformUri.getPort() == -1 || platformUri.getPort() == 443)
                              && !isPrivateHost(platformUri.getHost());
        boolean localDevelopment = allowLocalPlatform
                                   && ("http".equalsIgnoreCase(platformUri.getScheme())
                                       || "https".equalsIgnoreCase(platformUri.getScheme()))
                                   && (platformUri.getPort() == -1
                                       || (platformUri.getPort() >= 1 && platformUri.getPort() <= 65535))
                                   && isLoopbackHost(platformUri.getHost());
        return publicHttps || localDevelopment;
    }

    private static int parseInteger(Map<String, String> environment, String key, int defaultValue) {
        String value = environment.get(key);
        if (value == null || value.isBlank()) {
            return defaultValue;
        }
        try {
            return Integer.parseInt(value);
        } catch (NumberFormatException exception) {
            throw new IllegalArgumentException(key + " must be an integer", exception);
        }
    }

    static boolean isPrivateHost(String rawHost) {
        String host = stripIpv6Brackets(rawHost.toLowerCase(Locale.ROOT));
        if (isLocalHostName(host)) {
            return true;
        }
        if (host.contains(":")) {
            return isPrivateIpv6(host);
        }
        return isPrivateIpv4(host);
    }

    private static String stripIpv6Brackets(String host) {
        if (host.startsWith("[") && host.endsWith("]")) {
            return host.substring(1, host.length() - 1);
        }
        return host;
    }

    private static boolean isLocalHostName(String host) {
        return host.equals("localhost") || LOCAL_HOST_SUFFIXES.stream().anyMatch(host::endsWith);
    }

    private static boolean isPrivateIpv6(String host) {
        return PRIVATE_IPV6_EXACT.contains(host)
               || PRIVATE_IPV6_PREFIXES.stream().anyMatch(host::startsWith)
               || IPV6_LINK_LOCAL.matcher(host).matches();
    }

    private static boolean isPrivateIpv4(String host) {
        if (!IPV4_ADDRESS.matcher(host).matches()) {
            return false;
        }
        int[] octets = Arrays.stream(host.split("\\.")).mapToInt(Integer::parseInt).toArray();
        if (Arrays.stream(octets).anyMatch(octet -> octet > MAX_OCTET)) {
            // Not a valid address: fail closed.
            return true;
        }
        return octets[0] >= FIRST_MULTICAST_OCTET
               || RESERVED_IPV4_RANGES.stream().anyMatch(range -> range.contains(octets[0], octets[1]));
    }

    /** A reserved IPv4 block expressed by its first octet and an inclusive range of second octets. */
    private record Ipv4Range(int firstOctet, int minSecondOctet, int maxSecondOctet) {

        static Ipv4Range wholeBlock(int firstOctet) {
            return new Ipv4Range(firstOctet, 0, MAX_OCTET);
        }

        boolean contains(int first, int second) {
            return first == firstOctet && second >= minSecondOctet && second <= maxSecondOctet;
        }
    }

    private static final int MAX_OCTET = 255;

    /** 224.0.0.0/4 multicast and everything above it (240.0.0.0/4 reserved, broadcast). */
    private static final int FIRST_MULTICAST_OCTET = 224;

    private static final List<String> LOCAL_HOST_SUFFIXES = List.of(".localhost", ".local", ".internal");

    private static final Set<String> PRIVATE_IPV6_EXACT = Set.of("::", "::1");

    /** Unique local (fc00::/7) and IPv4-mapped addresses. */
    private static final List<String> PRIVATE_IPV6_PREFIXES = List.of("fc", "fd", "::ffff:");

    /** Link-local fe80::/10. */
    private static final Pattern IPV6_LINK_LOCAL = Pattern.compile("^fe[89ab].*");

    private static final Pattern IPV4_ADDRESS = Pattern.compile("\\d{1,3}(?:\\.\\d{1,3}){3}");

    private static final List<Ipv4Range> RESERVED_IPV4_RANGES = List.of(
            Ipv4Range.wholeBlock(0),               // 0.0.0.0/8 "this network"
            Ipv4Range.wholeBlock(10),              // 10.0.0.0/8 private
            Ipv4Range.wholeBlock(127),             // 127.0.0.0/8 loopback
            new Ipv4Range(100, 64, 127),           // 100.64.0.0/10 carrier-grade NAT
            new Ipv4Range(169, 254, 254),          // 169.254.0.0/16 link-local
            new Ipv4Range(172, 16, 31),            // 172.16.0.0/12 private
            new Ipv4Range(192, 0, 0),              // 192.0.0.0/16 (IETF assignments, TEST-NET-1)
            new Ipv4Range(192, 168, 168),          // 192.168.0.0/16 private
            new Ipv4Range(198, 18, 19)             // 198.18.0.0/15 benchmarking
    );

    private static boolean isLoopbackHost(String rawHost) {
        String host = rawHost.toLowerCase(Locale.ROOT);
        if (host.startsWith("[") && host.endsWith("]")) {
            host = host.substring(1, host.length() - 1);
        }
        if (host.equals("localhost") || host.endsWith(".localhost") || host.equals("::1")) {
            return true;
        }
        if (!host.matches("\\d{1,3}(?:\\.\\d{1,3}){3}")) {
            return false;
        }
        String[] parts = host.split("\\.");
        for (String part : parts) {
            if (Integer.parseInt(part) > 255) {
                return false;
            }
        }
        return Integer.parseInt(parts[0]) == 127;
    }
}
