package com.connectease.repository;

import com.connectease.entity.Trend;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TrendRepository extends JpaRepository<Trend, Long> {
    List<Trend> findTop50ByOrderByPostCountDesc();
    java.util.Optional<Trend> findByHashtag(String hashtag);
}
