package com.devteria.spring_ai_chat_bot.repository;

import com.devteria.spring_ai_chat_bot.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, String> {
    List<ChatMessage> findAllBySessionIdOrderByCreatedAtAsc(String sessionId);
}
