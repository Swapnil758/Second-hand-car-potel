package com.carbazaar.backend.modules.document.controller;

import com.carbazaar.backend.modules.document.model.DocStatus;
import com.carbazaar.backend.modules.document.model.DocType;
import com.carbazaar.backend.modules.document.model.Document;
import com.carbazaar.backend.modules.document.service.DocumentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/documents")
@CrossOrigin(origins = "http://localhost:5173")
public class DocumentController {

    @Autowired
    private DocumentService documentService;

    @PostMapping("/upload")
    public ResponseEntity<Document> uploadDocument(@RequestBody Map<String, String> body, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        UUID carId = UUID.fromString(body.get("carId"));
        DocType docType = DocType.valueOf(body.get("docType").toUpperCase());
        String filename = body.getOrDefault("filename", "document.pdf");
        return ResponseEntity.ok(documentService.uploadDocument(carId, docType, filename));
    }

    @GetMapping("/car/{carId}")
    public ResponseEntity<List<Document>> getDocumentsForCar(@PathVariable UUID carId) {
        return ResponseEntity.ok(documentService.getDocumentsForCar(carId));
    }

    @PutMapping("/{id}/verify")
    public ResponseEntity<Document> verifyDocument(
            @PathVariable UUID id,
            @RequestBody Map<String, String> body,
            Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        DocStatus status = DocStatus.valueOf(body.get("status").toUpperCase());
        return ResponseEntity.ok(documentService.verifyDocument(id, status));
    }
}
