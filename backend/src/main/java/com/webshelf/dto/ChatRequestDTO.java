package com.webshelf.dto;

import java.util.List;
import java.util.Map;

public class ChatRequestDTO {
    private String message;
    private List<Map<String, Object>> history;
    private Long customerId;

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public List<Map<String, Object>> getHistory() { return history; }
    public void setHistory(List<Map<String, Object>> history) { this.history = history; }

    public Long getCustomerId() { return customerId; }
    public void setCustomerId(Long customerId) { this.customerId = customerId; }
}
