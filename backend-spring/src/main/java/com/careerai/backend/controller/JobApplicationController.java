package com.careerai.backend.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.careerai.backend.model.ApplicationStatus;
import com.careerai.backend.model.JobApplication;
import com.careerai.backend.repository.JobApplicationRepository;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
public class JobApplicationController {

    private final JobApplicationRepository repository;

    @GetMapping
    public List<JobApplication> getAllApplications() {
        return repository.findAll();
    }

    @PostMapping
    public JobApplication createApplication(@RequestBody JobApplication app) {
        return repository.save(app);
    }

    @PutMapping("/{id}")
    public ResponseEntity<JobApplication> updateApplication(
            @PathVariable Long id,
            @RequestBody JobApplication updated) {
        return repository.findById(id)
                .map(existing -> {
                    existing.setCompany(updated.getCompany());
                    existing.setPosition(updated.getPosition());
                    existing.setStatus(updated.getStatus());
                    existing.setRecruiterName(updated.getRecruiterName());
                    existing.setRecruiterEmail(updated.getRecruiterEmail());
                    existing.setInterviewDate(updated.getInterviewDate());
                    existing.setJobDescription(updated.getJobDescription());
                    existing.setAtsScore(updated.getAtsScore());
                    existing.setMissingSkills(updated.getMissingSkills());
                    return ResponseEntity.ok(repository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteApplication(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/stats")
    public Map<String, Long> getStats() {
        List<JobApplication> all = repository.findAll();
        return Map.of(
                "total", (long) all.size(),
                "applied", all.stream().filter(a -> a.getStatus() == ApplicationStatus.APPLIED).count(),
                "interview", all.stream().filter(a -> a.getStatus() == ApplicationStatus.INTERVIEW).count(),
                "selected", all.stream().filter(a -> a.getStatus() == ApplicationStatus.SELECTED).count(),
                "rejected", all.stream().filter(a -> a.getStatus() == ApplicationStatus.REJECTED).count()
        );
    }
}