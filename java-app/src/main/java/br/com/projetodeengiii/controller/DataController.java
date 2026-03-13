package br.com.projetodeengiii.controller;

import br.com.projetodeengiii.model.Coordinator;
import br.com.projetodeengiii.model.FormTemplate;
import br.com.projetodeengiii.model.NotificationMessage;
import br.com.projetodeengiii.service.InMemoryDataService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class DataController {
    private final InMemoryDataService dataService;

    public DataController(InMemoryDataService dataService) {
        this.dataService = dataService;
    }

    @GetMapping("/coordinators")
    public List<Coordinator> listCoordinators() { return dataService.listCoordinators(); }

    @PostMapping("/coordinators")
    public Coordinator createCoordinator(@RequestBody Coordinator coordinator) { return dataService.saveCoordinator(coordinator); }

    @PutMapping("/coordinators/{id}")
    public ResponseEntity<Coordinator> updateCoordinator(@PathVariable String id, @RequestBody Coordinator coordinator) {
        return dataService.updateCoordinator(id, coordinator).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/coordinators/{id}")
    public ResponseEntity<Void> deleteCoordinator(@PathVariable String id) {
        return dataService.deleteCoordinator(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }

    @GetMapping("/forms")
    public List<FormTemplate> listForms() { return dataService.listForms(); }

    @PostMapping("/forms")
    public FormTemplate createForm(@RequestBody FormTemplate form) { return dataService.saveForm(form); }

    @DeleteMapping("/forms/{id}")
    public ResponseEntity<Void> deleteForm(@PathVariable String id) { return dataService.deleteForm(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build(); }

    @GetMapping("/notifications")
    public List<NotificationMessage> listNotifications() { return dataService.listNotifications(); }

    @PostMapping("/notifications")
    public NotificationMessage createNotification(@RequestBody NotificationMessage notification) { return dataService.saveNotification(notification); }

    @GetMapping("/reports/summary")
    public Map<String, Object> summary() { return dataService.summary(); }

    @PostMapping("/migration")
    public Map<String, Object> migrate() {
        return Map.of("message", "Migração concluída", "status", Map.of(
                "coordinators", true,
                "forms", true,
                "participants", true,
                "notifications", true,
                "attendance", true
        ));
    }
}
