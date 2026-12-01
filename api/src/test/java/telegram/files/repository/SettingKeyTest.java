package telegram.files.repository;

import cn.hutool.core.lang.Version;
import org.drinkless.tdlib.TdApi;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class SettingKeyTest {

    @Test
    void defaultValuesMatchDocumentedBehaviour() {
        assertEquals(false, SettingKey.uniqueOnly.defaultValue);
        assertEquals(false, SettingKey.shareEnabled.defaultValue);
        assertEquals(300, SettingKey.avgSpeedInterval.defaultValue);
        assertEquals(0, SettingKey.tdlibIdleTimeoutMinutes.defaultValue);
        assertEquals("bits", SettingKey.speedUnits.defaultValue);
        assertNull(SettingKey.imageLoadSize.defaultValue);
    }

    @Test
    void convertersParsePrimitiveValues() {
        assertEquals(true, SettingKey.uniqueOnly.converter.apply("true"));
        assertEquals(42, SettingKey.autoDownloadLimit.converter.apply("42"));
        assertEquals("large", SettingKey.imageLoadSize.converter.apply("large"));
        assertEquals(new Version("0.4.1"), SettingKey.version.converter.apply("0.4.1"));
    }

    @Test
    void tagsConverterSplitsCommaSeparatedValues() {
        assertEquals(List.of("a", "b", "c"), SettingKey.tags.converter.apply("a,b,c"));
        assertNull(SettingKey.tags.converter.apply(""));
    }

    @Test
    void jsonConvertersMapToTypedRecordsAndHandleBlank() {
        SettingTimeLimitedDownload limited = (SettingTimeLimitedDownload) SettingKey.autoDownloadTimeLimited
                .converter.apply("{\"startTime\":\"22:00\",\"endTime\":\"06:00\"}");
        assertEquals("22:00", limited.startTime);
        assertEquals("06:00", limited.endTime);
        assertNull(SettingKey.autoDownloadTimeLimited.converter.apply(" "));

        SettingProxyRecords proxys = (SettingProxyRecords) SettingKey.proxys.converter.apply(
                "{\"items\":[{\"name\":\"p1\",\"server\":\"127.0.0.1\",\"port\":1080,\"type\":\"socks5\"}]}");
        assertEquals(1, proxys.items.size());
        assertEquals(1080, proxys.getProxy("p1").orElseThrow().port);
        assertNull(SettingKey.proxys.converter.apply(null));
    }

    @Test
    void proxyLookupByName() {
        SettingProxyRecords records = new SettingProxyRecords();
        SettingProxyRecords.Item item = new SettingProxyRecords.Item();
        item.name = "main";
        records.items.add(item);

        assertTrue(records.getProxy("main").isPresent());
        assertTrue(records.getProxy("other").isEmpty());
    }

    @Test
    void proxyItemComparesWithTdlibProxyByServerPortAndType() {
        SettingProxyRecords.Item item = new SettingProxyRecords.Item();
        item.server = "proxy.local";
        item.port = 1080;
        item.type = "socks5";

        TdApi.Proxy same = new TdApi.Proxy();
        same.server = "proxy.local";
        same.port = 1080;
        same.type = new TdApi.ProxyTypeSocks5();

        TdApi.Proxy otherType = new TdApi.Proxy();
        otherType.server = "proxy.local";
        otherType.port = 1080;
        otherType.type = new TdApi.ProxyTypeHttp();

        assertTrue(item.equalsTdProxy(same));
        assertFalse(item.equalsTdProxy(otherType));
        assertFalse(item.equalsTdProxy(null));
    }

    @Test
    void proxyTypeConversion() {
        SettingProxyRecords.Item item = new SettingProxyRecords.Item();

        assertEquals("http", item.convertType(new TdApi.ProxyTypeHttp()));
        assertEquals("socks5", item.convertType(new TdApi.ProxyTypeSocks5()));
        assertEquals("mtproto", item.convertType(new TdApi.ProxyTypeMtproto()));
        assertNull(item.convertType(null));
    }
}
