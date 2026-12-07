package com.devteria.spring_ai_chat_bot.service;

import com.devteria.spring_ai_chat_bot.controller.model.ChatParam;
import com.devteria.spring_ai_chat_bot.controller.model.ChatResponse;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.session.SessionService;
import org.springframework.ai.session.advisor.SessionAdvisors;
import org.springframework.ai.session.compaction.ChatModelSummarizer;
import org.springframework.ai.session.compaction.TurnCountTrigger;
import org.springframework.ai.session.compaction.WindowCompactionStrategy;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ChatService {
    private final ChatClient chatClient;

    @Autowired
    public ChatService(ChatClient.Builder chatBuilder, ChatModel chatModel, SessionService sessionService){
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
        String content =
                chatClient.prompt()
                        .user(param.message())
                        .advisors(SessionAdvisors.session(param.session()))
                        .call()
                        .content();

        return new ChatResponse(content);
    }
}
