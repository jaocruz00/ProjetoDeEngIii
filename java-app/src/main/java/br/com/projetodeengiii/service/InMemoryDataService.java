package br.com.projetodeengiii.service;

import br.com.projetodeengiii.model.*;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class InMemoryDataService {
    private static final String LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    private static final String DIGITS = "0123456789";
    private final SecureRandom random = new SecureRandom();

    private final Map<String, Coordinator> coordinators = new ConcurrentHashMap<>();
    private final Map<String, FormTemplate> forms = new ConcurrentHashMap<>();
    private final Map<String, Participant> participants = new ConcurrentHashMap<>();
    private final Map<String, NotificationMessage> notifications = new ConcurrentHashMap<>();

    public List<Coordinator> listCoordinators() { return coordinators.values().stream().sorted(Comparator.comparing(Coordinator::getCreatedAt).reversed()).toList(); }

    public Coordinator saveCoordinator(Coordinator coordinator) {
        if (coordinator.getValidationCode() == null || coordinator.getValidationCode().isBlank()) {
            coordinator.setValidationCode(generateCode());
        }
        coordinators.put(coordinator.getId(), coordinator);
        return coordinator;
    }

    public Optional<Coordinator> updateCoordinator(String id, Coordinator input) {
        Coordinator existing = coordinators.get(id);
        if (existing == null) return Optional.empty();
        existing.setName(input.getName());
        existing.setDocument(input.getDocument());
        existing.setAge(input.getAge());
        existing.setCamp(input.getCamp());
        existing.setEmail(input.getEmail());
        existing.setEvent(input.getEvent());
        existing.setTeam(input.getTeam());
        existing.setLocation(input.getLocation());
        return Optional.of(existing);
    }

    public boolean deleteCoordinator(String id) { return coordinators.remove(id) != null; }

    public List<FormTemplate> listForms() { return new ArrayList<>(forms.values()); }
    public FormTemplate saveForm(FormTemplate form) { forms.put(form.getId(), form); return form; }
    public boolean deleteForm(String id) { return forms.remove(id) != null; }

    public List<NotificationMessage> listNotifications() { return notifications.values().stream().sorted(Comparator.comparing(NotificationMessage::getCreatedAt).reversed()).toList(); }
    public NotificationMessage saveNotification(NotificationMessage notification) { notifications.put(notification.getId(), notification); return notification; }

    public Map<String, Object> summary() {
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("coordinators", coordinators.size());
        stats.put("forms", forms.size());
        stats.put("participants", participants.size());
        stats.put("notifications", notifications.size());
        stats.put("activeCoordinators", coordinators.values().stream().filter(c -> c.getEmail() != null && !c.getEmail().isBlank()).count());
        return stats;
    }

    public String generateCode() {
        return "" + LETTERS.charAt(random.nextInt(LETTERS.length())) + LETTERS.charAt(random.nextInt(LETTERS.length())) +
                DIGITS.charAt(random.nextInt(DIGITS.length())) + DIGITS.charAt(random.nextInt(DIGITS.length())) +
                DIGITS.charAt(random.nextInt(DIGITS.length())) + DIGITS.charAt(random.nextInt(DIGITS.length()));
    }
}
