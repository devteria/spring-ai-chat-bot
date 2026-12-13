package com.devteria.spring_ai_chat_bot.controller;

import com.devteria.spring_ai_chat_bot.controller.model.*;
import com.devteria.spring_ai_chat_bot.service.ChatService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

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

    @PostMapping("/sessions")
    public SessionDto createSession(@RequestBody SessionParam param) {
        return chatService.createSession(param);
    }

    @GetMapping("/sessions")
    public List<SessionDto> getSessions(){
        return chatService.getSessions();
    }

    @GetMapping("/sessions/{sessionId}/messages")
    public List<ChatMessageDto> getMessages(@PathVariable String sessionId) {
        return chatService.getMessages(sessionId);
    }
}
