package com.devteria.spring_ai_chat_bot.web;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class ChatPageController {

    @GetMapping("/")
    public String chat() {
        return "chat";
    }
}
