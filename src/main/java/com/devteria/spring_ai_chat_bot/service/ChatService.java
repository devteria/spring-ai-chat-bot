package com.devteria.spring_ai_chat_bot.service;

import com.devteria.spring_ai_chat_bot.controller.model.ChatParam;
import com.devteria.spring_ai_chat_bot.controller.model.ChatResponse;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ChatService {
    private final ChatClient chatClient;

    @Autowired
    public ChatService(ChatClient.Builder chatBuilder){
        this.chatClient = chatBuilder.build();
    }

    public ChatResponse chat(ChatParam param) {
        String content =
                chatClient.prompt()
                        .user(param.message())
                        .call()
                        .content();

        return new ChatResponse(content);
    }
}
