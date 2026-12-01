package telegram.files.repository.impl;

import cn.hutool.core.collection.CollUtil;
import cn.hutool.core.convert.Convert;
import cn.hutool.core.util.StrUtil;
import cn.hutool.log.Log;
import cn.hutool.log.LogFactory;
import telegram.files.MessyUtils;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

/**
 * Builds the WHERE / ORDER BY clauses and named parameters for {@link FileRepositoryImpl#getFiles}.
 * Each filter lives in its own small method so the query stays easy to read and test.
 */
final class FileQuery {

    private static final Log log = LogFactory.get();

    private static final Set<String> SORT_COLUMNS = Set.of("date", "completion_date", "size", "reaction_count");

    private static final Set<String> SORT_ORDERS = Set.of("asc", "desc");

    static final int DEFAULT_PAGE_SIZE = 20;

    private static final int DATE_RANGE_PARTS = 2;

    private static final int SIZE_RANGE_PARTS = 2;

    private static final long MILLIS_PER_SECOND = 1000L;

    private final StringBuilder where = new StringBuilder("type != 'thumbnail'");

    private final Map<String, Object> params = new HashMap<>();

    FileQuery(int limit) {
        params.put("limit", limit);
    }

    void and(String clause) {
        where.append(" AND ").append(clause);
    }

    void andIf(boolean condition, String clause, String paramName, Object value) {
        if (condition) {
            and(clause);
            params.put(paramName, value);
        }
    }

    void param(String name, Object value) {
        params.put(name, value);
    }

    String where() {
        return where.toString();
    }

    Map<String, Object> params() {
        return params;
    }

    static void appendTypeFilter(FileQuery query, String type) {
        if (StrUtil.isBlank(type) || Objects.equals(type, "all")) {
            return;
        }
        if (Objects.equals(type, "media")) {
            query.and("type IN ('photo', 'video')");
        } else {
            query.andIf(true, "type = #{type}", "type", type);
        }
    }

    static void appendTagFilter(FileQuery query, List<String> tags) {
        List<String> tagClauses = new ArrayList<>();
        for (String tag : CollUtil.emptyIfNull(tags)) {
            if (StrUtil.isBlank(tag)) {
                continue;
            }
            String paramName = "tag" + tagClauses.size();
            tagClauses.add("tags LIKE #{" + paramName + "}");
            query.param(paramName, "%%" + tag + "%%");
        }
        if (!tagClauses.isEmpty()) {
            query.and("(%s)".formatted(String.join(" OR ", tagClauses)));
        }
    }

    static void appendDateFilter(FileQuery query, String dateType, String dateRange) {
        if (StrUtil.isBlank(dateType) || StrUtil.isBlank(dateRange)) {
            return;
        }
        String[] dates = dateRange.split(",");
        if (dates.length != DATE_RANGE_PARTS) {
            return;
        }
        long startTime = LocalDate.parse(dates[0], DateTimeFormatter.ISO_DATE)
                .atStartOfDay()
                .atZone(ZoneId.systemDefault()).toInstant().toEpochMilli();
        long endTime = LocalDate.parse(dates[1], DateTimeFormatter.ISO_DATE)
                .atTime(LocalTime.MAX)
                .atZone(ZoneId.systemDefault()).toInstant().toEpochMilli();
        if (Objects.equals(dateType, "sent")) {
            // Message dates are stored in seconds, completion dates in milliseconds.
            query.and("date >= #{startTime} AND date <= #{endTime}");
            startTime = startTime / MILLIS_PER_SECOND;
            endTime = endTime / MILLIS_PER_SECOND;
        } else {
            query.and("completion_date >= #{startTime} AND completion_date <= #{endTime}");
        }
        query.param("startTime", startTime);
        query.param("endTime", endTime);
    }

    static void appendSizeFilter(FileQuery query, String sizeRange, String sizeUnit) {
        if (StrUtil.isBlank(sizeRange) || StrUtil.isBlank(sizeUnit)) {
            return;
        }
        String[] sizes = sizeRange.split(",");
        if (sizes.length != SIZE_RANGE_PARTS) {
            return;
        }
        query.and("size >= #{minSize} AND size <= #{maxSize}");
        query.param("minSize", MessyUtils.convertToByte(Convert.toLong(sizes[0]), sizeUnit));
        query.param("maxSize", MessyUtils.convertToByte(Convert.toLong(sizes[1]), sizeUnit));
    }

    static boolean isSupportedSort(String sort, String order) {
        return StrUtil.isNotBlank(sort) && StrUtil.isNotBlank(order)
               && SORT_COLUMNS.contains(sort) && SORT_ORDERS.contains(order);
    }

    static String resolveOrderBy(FileQuery query, String sort, String order, boolean customSort) {
        if (!customSort) {
            if (StrUtil.isNotBlank(sort) || StrUtil.isNotBlank(order)) {
                log.warn("Ignored unsupported file sort: sort={}, order={}", sort, order);
            }
            return "message_id DESC";
        }
        if (Objects.equals(sort, "completion_date")) {
            // Files that never completed have no completion date to sort by.
            query.and("completion_date IS NOT NULL");
        }
        return "%s %s, message_id DESC".formatted(sort, order);
    }

    static void appendCursor(FileQuery query, Map<String, String> filter, boolean customSort,
                                     String sort, String order) {
        long fromMessageId = Convert.toLong(filter.get("fromMessageId"), 0L);
        if (fromMessageId <= 0) {
            return;
        }
        query.param("fromMessageId", fromMessageId);
        if (!customSort) {
            query.and("message_id < #{fromMessageId}");
            return;
        }
        query.param("fromSortField", Convert.toLong(filter.get("fromSortField")));
        query.and("(%s %s #{fromSortField} OR (%s = #{fromSortField} AND message_id < #{fromMessageId}))".formatted(
                sort, Objects.equals(order, "asc") ? ">" : "<", sort));
    }
}
