package br.com.projetodeengiii.model;

import java.time.Instant;
import java.util.UUID;

public class Coordinator {
    private String id;
    private String name;
    private String document;
    private int age;
    private String camp;
    private String event;
    private String team;
    private String location;
    private String email;
    private String validationCode;
    private Instant createdAt;

    public Coordinator() {
        this.id = UUID.randomUUID().toString();
        this.createdAt = Instant.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDocument() { return document; }
    public void setDocument(String document) { this.document = document; }
    public int getAge() { return age; }
    public void setAge(int age) { this.age = age; }
    public String getCamp() { return camp; }
    public void setCamp(String camp) { this.camp = camp; }
    public String getEvent() { return event; }
    public void setEvent(String event) { this.event = event; }
    public String getTeam() { return team; }
    public void setTeam(String team) { this.team = team; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getValidationCode() { return validationCode; }
    public void setValidationCode(String validationCode) { this.validationCode = validationCode; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
