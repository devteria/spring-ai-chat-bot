# Spring AI Chat Bot

Source code for the [YouTube video series](https://www.youtube.com/playlist?list=PLF5T-UxzQUNM) on building an AI chatbot with **Spring AI**, **Spring AI Session**, **RAG (Retrieval-Augmented Generation)**, and **Google Gemini**.

[![YouTube Playlist](https://img.shields.io/badge/YouTube-Watch%20the%20Series-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://www.youtube.com/playlist?list=PLF5T-UxzQUNM)

> [!NOTE]
> This repository is built incrementally alongside the video series. See the [Series Roadmap](#series-roadmap) below for what is currently implemented and what is coming in upcoming episodes.

---

## Tech Stack

- **Java:** 25
- **Spring Boot:** 4.2.0
- **Spring AI:** 2.1.0 (`spring-ai-starter-model-google-genai`)
- **LLM Provider:** Google Gemini (`gemini-flash-lite-latest`)
- **Build Tool:** Maven (via included `./mvnw` wrapper)

---

## Series Roadmap

- [x] **Part 1 — Project Setup & Basic Gemini Chat** ([Watch Video](https://youtu.be/RxGvFy2GMHM))
  - Spring Boot + Spring AI (`spring-ai-starter-model-google-genai`) setup
  - Configuring Google Gemini API key and model in `application.yml`
  - Building a basic `ChatClient` service and `POST /chat` REST endpoint
- [ ] **Part 2 — Spring AI Session / Conversation Memory** *(upcoming)*
  - Maintaining multi-turn conversation context per session
- [ ] **Part 3 — RAG (Retrieval-Augmented Generation)** *(upcoming)*
  - Ingesting custom documents, generating embeddings, and grounding Gemini responses with retrieved context

> Watch the full series on the [YouTube Playlist](https://www.youtube.com/playlist?list=PLF5T-UxzQUNM). Links to individual episodes and corresponding git branches/tags can be added here as episodes are released.

---

## Prerequisites

- **JDK 25** installed and configured
- A **Google Gemini API Key** (create one in [Google AI Studio](https://aistudio.google.com/))

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/devteria/spring-ai-chat-bot
cd spring-ai-chat-bot
```

### 2. Set your Gemini API key

Export the `GOOGLE_API_KEY` environment variable (used by `src/main/resources/application.yml`):

**macOS / Linux:**

```bash
export GOOGLE_API_KEY="your-google-api-key"
```

**Windows (PowerShell):**

```powershell
$env:GOOGLE_API_KEY="your-google-api-key"
```

### 3. Run the application

```bash
./mvnw spring-boot:run
```

On Windows:

```powershell
.\mvnw.cmd spring-boot:run
```

The server starts on `http://localhost:8080`.

---

## Configuration

`src/main/resources/application.yml`:

```yaml
spring:
  application:
    name: spring-ai-chat-bot

  ai:
    model:
      chat: google-genai
    google:
      gen-ai:
        api-key: ${GOOGLE_API_KEY}
        chat:
          model: gemini-flash-lite-latest
```

---

## API Usage

### `POST /chat`

Send a message to the chatbot and receive a Gemini-generated response.

**Request:**

```bash
curl -X POST http://localhost:8080/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello! What can you help me with?"}'
```

**Request Body (`ChatParam`):**

```json
{
  "message": "Hello! What can you help me with?"
}
```

**Response Body (`ChatResponse`):**

```json
{
  "message": "..."
}
```

---

## Project Structure

```text
.
├── pom.xml
├── mvnw / mvnw.cmd
└── src
    ├── main
    │   ├── java/com/devteria/spring_ai_chat_bot
    │   │   ├── SpringAiChatBotApplication.java
    │   │   ├── controller
    │   │   │   ├── ChatController.java
    │   │   │   └── model
    │   │   │       ├── ChatParam.java
    │   │   │       └── ChatResponse.java
    │   │   └── service
    │   │       └── ChatService.java
    │   └── resources
    │       └── application.yml
    └── test
        └── java/com/devteria/spring_ai_chat_bot
            └── SpringAiChatBotApplicationTests.java
```
