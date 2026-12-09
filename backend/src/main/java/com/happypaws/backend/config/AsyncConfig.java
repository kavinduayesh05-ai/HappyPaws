package com.happypaws.backend.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;

/** Lets @Async methods (like sending email) run in the background. */
@Configuration
@EnableAsync
public class AsyncConfig {
}
