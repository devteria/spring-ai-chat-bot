package com.devteria.spring_ai_chat_bot.service;

import com.devteria.spring_ai_chat_bot.controller.model.*;
import com.devteria.spring_ai_chat_bot.entity.ChatMessage;
import com.devteria.spring_ai_chat_bot.entity.ChatSession;
import com.devteria.spring_ai_chat_bot.repository.ChatMessageRepository;
import com.devteria.spring_ai_chat_bot.repository.ChatSessionRepository;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.session.SessionService;
import org.springframework.ai.session.advisor.SessionAdvisors;
import org.springframework.ai.session.compaction.TurnCountTrigger;
import org.springframework.ai.session.compaction.ChatModelSummarizer;
import org.springframework.ai.session.compaction.WindowCompactionStrategy;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
public class ChatService {
    private final ChatClient chatClient;
    private final ChatSessionRepository chatSessionRepository;
    private final ChatMessageRepository chatMessageRepository;

    @Autowired
    public ChatService(ChatClient.Builder chatBuilder,
                       ChatModel chatModel,
                       SessionService sessionService,
                       ChatSessionRepository chatSessionRepository,
                       ChatMessageRepository chatMessageRepository){
        this.chatSessionRepository = chatSessionRepository;
        this.chatMessageRepository = chatMessageRepository;

        this.chatClient = chatBuilder
                .defaultAdvisors(SessionAdvisors.builder(sessionService)
                        .compaction(new TurnCountTrigger(20),
                                WindowCompactionStrategy.builder()
                                        .summarizer(
                                                ChatModelSummarizer.builder(chatModel)
                                                        .systemPrompt("Keep important information")
                                                        .build())
                                        .lastTurns(10)
                                        .build())
                        .build())
                .build();
    }

    public ChatResponse chat(ChatParam param) {
        var userMessage = new ChatMessage();
        userMessage.setSessionId(param.session());
        userMessage.setType("USER");
        userMessage.setContent(param.message());
        userMessage.setCreatedAt(Instant.now());
        chatMessageRepository.save(userMessage);

        String content =
                chatClient.prompt()
                        .user(param.message())
                        .advisors(SessionAdvisors.session(param.session()))
                        .call()
                        .content();

        var agentMessage = new ChatMessage();
        agentMessage.setSessionId(param.session());
        agentMessage.setType("ASSISTANT");
        agentMessage.setContent(content);
        agentMessage.setCreatedAt(Instant.now());
        chatMessageRepository.save(agentMessage);

        return new ChatResponse(content);
    }

    public SessionDto createSession(SessionParam param) {
        var chatSession = new ChatSession();
        chatSession.setUserId("guest");
        chatSession.setName(param.name());

        chatSession = chatSessionRepository.save(chatSession);

        return new SessionDto(chatSession.getId(),
                chatSession.getUserId(),
                chatSession.getName());
    }

    public List<SessionDto> getSessions() {
        String userId = "guest";
        return chatSessionRepository.findAllByUserId(userId)
                .stream().map(chatSession -> new SessionDto(
                        chatSession.getId(), chatSession.getUserId(),
                        chatSession.getName()
                )).toList();
    }

    public List<ChatMessageDto> getMessages(String sessionId) {
        return chatMessageRepository.findAllBySessionIdOrderByCreatedAtAsc(sessionId)
                .stream().map(chatMessage ->
                        new ChatMessageDto(
                                chatMessage.getId(),
                                chatMessage.getSessionId(),
                                chatMessage.getType(),
                                chatMessage.getContent(),
                                chatMessage.getCreatedAt()
                        )).toList();
    }
}
