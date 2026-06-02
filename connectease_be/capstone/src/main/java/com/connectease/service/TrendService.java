package com.connectease.service;

import com.connectease.entity.Trend;
import com.connectease.repository.TrendRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class TrendService {

    private final TrendRepository trendRepository;
    private static final Pattern HASHTAG_PATTERN = Pattern.compile("#(\\w+)");

    @Transactional
    public void updateTrendsFromContent(String content) {
        if (content == null) return;

        Matcher matcher = HASHTAG_PATTERN.matcher(content);
        while (matcher.find()) {
            String hashtag = "#" + matcher.group(1);
            
            Trend trend = trendRepository.findByHashtag(hashtag)
                    .orElse(Trend.builder()
                            .hashtag(hashtag)
                            .description("Trend del momento")
                            .postCount(0)
                            .build());
            
            trend.setPostCount(trend.getPostCount() + 1);
            trendRepository.save(trend);
        }
    }
}
