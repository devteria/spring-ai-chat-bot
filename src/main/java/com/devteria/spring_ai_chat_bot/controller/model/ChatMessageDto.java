package com.devteria.spring_ai_chat_bot.controller.model;

import java.time.Instant;

public record ChatMessageDto (String id, String sessionId,
                              String type, String content,
                              Instant createdAt){
}
