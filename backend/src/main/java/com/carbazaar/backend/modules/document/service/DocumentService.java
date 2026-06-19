package com.carbazaar.backend.modules.document.service;

import com.carbazaar.backend.modules.car.model.Car;
import com.carbazaar.backend.modules.car.model.CarStatus;
import com.carbazaar.backend.modules.car.repository.CarRepository;
import com.carbazaar.backend.modules.car.service.CarService;
import com.carbazaar.backend.modules.document.model.DocStatus;
import com.carbazaar.backend.modules.document.model.DocType;
import com.carbazaar.backend.modules.document.model.Document;
import com.carbazaar.backend.modules.document.repository.DocumentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class DocumentService {

    private static final Logger log = LoggerFactory.getLogger(DocumentService.class);

    @Autowired
    private DocumentRepository documentRepository;

    @Autowired
    private CarRepository carRepository;

    @Autowired
    private CarService carService;

    public Document uploadDocument(UUID carId, DocType docType, String originalFilename) {
        Car car = carService.getCarById(carId);

        // Simulate AWS S3 upload
        String mockS3Url = String.format("https://carbazaar-s3-bucket.s3.amazonaws.com/%s/%s_%s",
                docType.name().toLowerCase(), UUID.randomUUID().toString().substring(0, 8), originalFilename);

        log.info("[AWS S3] UPLOADED file '{}' for CarId: {} -> S3 URL: {}", originalFilename, carId, mockS3Url);

        Document document = Document.builder()
                .car(car)
                .docType(docType)
                .fileUrl(mockS3Url)
                .status(DocStatus.PENDING)
                .uploadedDate(LocalDateTime.now())
                .build();

        return documentRepository.save(document);
    }

    public List<Document> getDocumentsForCar(UUID carId) {
        return documentRepository.findByCarId(carId);
    }

    public Document verifyDocument(UUID documentId, DocStatus status) {
        Document doc = documentRepository.findById(documentId)
                .orElseThrow(() -> new IllegalArgumentException("Document not found"));

        doc.setStatus(status);
        doc = documentRepository.save(doc);

        log.info("[DOCUMENT MODULE] Document '{}' for Car '{}' marked as {}", doc.getDocType(), doc.getCar().getId(), status);

        // Inter-module flow: If the critical documents (RC_BOOK and INSURANCE) are verified,
        // we can set the car status to AVAILABLE automatically.
        checkAndActivateCar(doc.getCar().getId());

        return doc;
    }

    private void checkAndActivateCar(UUID carId) {
        Car car = carRepository.findById(carId)
                .orElseThrow(() -> new IllegalArgumentException("Car not found"));

        List<Document> docs = documentRepository.findByCarId(carId);
        boolean hasRc = false;
        boolean hasInsurance = false;

        for (Document d : docs) {
            if (d.getStatus() == DocStatus.VERIFIED) {
                if (d.getDocType() == DocType.RC_BOOK) hasRc = true;
                if (d.getDocType() == DocType.INSURANCE) hasInsurance = true;
            }
        }

        if (hasRc && hasInsurance && car.getStatus() == CarStatus.PENDING_VERIFICATION) {
            log.info("[DOCUMENT MODULE] Auto-activating car: {} {} (RC & Insurance Verified)", car.getBrand(), car.getModel());
            carService.approveCarListing(carId, CarStatus.AVAILABLE);
        }
    }
}
