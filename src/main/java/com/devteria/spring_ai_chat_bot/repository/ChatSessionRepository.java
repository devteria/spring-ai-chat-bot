package com.devteria.spring_ai_chat_bot.repository;

import com.devteria.spring_ai_chat_bot.entity.ChatSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatSessionRepository extends
        JpaRepository<ChatSession, String> {
    List<ChatSession> findAllByUserId(String userId);
}
