package com.connectease.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "trends")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Trend {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String hashtag;

    @Column(nullable = false)
    private String description;

    @Column(nullable = false)
    private Integer postCount;
}
