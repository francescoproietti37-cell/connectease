package com.connectease.controller;

import com.connectease.entity.Trend;
import com.connectease.repository.TrendRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/trends")
@RequiredArgsConstructor
public class TrendController {

    private final TrendRepository trendRepository;

    @GetMapping
    public ResponseEntity<List<Trend>> getTopTrends() {
        return ResponseEntity.ok(trendRepository.findTop50ByOrderByPostCountDesc());
    }
}
