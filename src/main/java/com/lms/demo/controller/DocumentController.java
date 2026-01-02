package com.lms.demo.controller;

import com.lms.demo.models.Document;
import com.lms.demo.repositories.DocumentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.List;

@RestController
@CrossOrigin(origins = "*")
public class DocumentController {

    @Autowired
    DocumentRepository docRepo;

    private final String UPLOAD_DIR = "uploads/documents/";

    // ✅ Upload Document
    @PostMapping("/upload-document")
    public String uploadDocument(
            @RequestParam("loanId") Long loanId,
            @RequestParam("docType") String docType,
            @RequestParam("file") MultipartFile file) {

        try {
            // Create directory
            File dir = new File(UPLOAD_DIR);
            if (!dir.exists()) {
                dir.mkdirs();
            }

            // Generate filename
            String filename = loanId + "_" + docType + "_" + System.currentTimeMillis() + "_" + file.getOriginalFilename();
            String filepath = UPLOAD_DIR + filename;

            // Save file
            file.transferTo(new File(filepath));

            // Save in database
            Document document = new Document();
            document.setLoanId(loanId);
            document.setDocType(docType);
            document.setFilePath(filepath);

            docRepo.save(document);

            return "Document Uploaded Successfully";

        } catch (IOException e) {
            return "Failed to upload: " + e.getMessage();
        }
    }

    // ✅ Get Documents by Loan ID
    @GetMapping("/documents/{loanId}")
    public List<Document> getDocuments(@PathVariable Long loanId) {
        return docRepo.findByLoanId(loanId);
    }

    // ✅ Delete Document (Admin)
    @DeleteMapping("/admin/delete-document/{docId}")
    public String deleteDocument(@PathVariable Long docId) {

        Document doc = docRepo.findById(docId)
                .orElseThrow(() -> new RuntimeException("Document not found"));

        // Delete file from disk
        File file = new File(doc.getFilePath());
        if (file.exists()) {
            file.delete();
        }

        // Delete from database
        docRepo.delete(doc);

        return "Document Deleted Successfully";
    }
}
