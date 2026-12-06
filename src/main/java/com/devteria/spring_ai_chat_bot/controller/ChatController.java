package com.devteria.spring_ai_chat_bot.controller;

import com.devteria.spring_ai_chat_bot.controller.model.ChatParam;
import com.devteria.spring_ai_chat_bot.controller.model.ChatResponse;
import com.devteria.spring_ai_chat_bot.service.ChatService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ChatController {
    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @PostMapping("/chat")
    public ChatResponse chat(@RequestBody ChatParam param) {
        return chatService.chat(param);
    }
}
