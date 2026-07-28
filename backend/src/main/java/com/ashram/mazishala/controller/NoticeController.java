package com.ashram.mazishala.controller;

import com.ashram.mazishala.model.*;
import com.ashram.mazishala.repository.*;
import com.ashram.mazishala.security.UserPrincipal;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/notices")
public class NoticeController {

    private final NoticeRepository noticeRepository;
    private final SchoolRepository schoolRepository;
    private final UserRepository userRepository;

    public NoticeController(NoticeRepository noticeRepository,
                            SchoolRepository schoolRepository,
                            UserRepository userRepository) {
        this.noticeRepository = noticeRepository;
        this.schoolRepository = schoolRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<Notice>> getNotices() {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String schoolId = principal.getSchoolId();
        String role = principal.getAuthorities().iterator().next().getAuthority();

        if (role.equals("ROLE_ADMIN")) {
            return ResponseEntity.ok(noticeRepository.findAllBySchoolIdOrderByCreatedAtDesc(schoolId));
        }

        // Map roles to corresponding target audience filters
        String audienceKey = switch (role) {
            case "ROLE_TEACHER" -> "TEACHERS";
            case "ROLE_WARDEN" -> "WARDENS";
            case "ROLE_PARENT" -> "PARENTS";
            default -> "ALL";
        };

        List<Notice> notices = noticeRepository.findAllBySchoolIdAndAudienceInOrderByCreatedAtDesc(
                schoolId, Arrays.asList("ALL", audienceKey));
        return ResponseEntity.ok(notices);
    }

    @PostMapping
    public ResponseEntity<?> createNotice(@RequestBody Notice notice) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String role = principal.getAuthorities().iterator().next().getAuthority();

        if (role.equals("ROLE_PARENT")) {
            return ResponseEntity.status(403).body("Parents cannot post notices.");
        }

        School school = schoolRepository.findById(principal.getSchoolId()).orElseThrow();
        User author = userRepository.findById(principal.getId()).orElseThrow();

        notice.setSchool(school);
        notice.setAuthor(author);

        Notice saved = noticeRepository.save(notice);
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteNotice(@PathVariable Long id) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Optional<Notice> noticeOpt = noticeRepository.findById(id);

        if (noticeOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Notice notice = noticeOpt.get();
        if (!notice.getSchool().getId().equals(principal.getSchoolId())) {
            return ResponseEntity.status(403).build();
        }

        String role = principal.getAuthorities().iterator().next().getAuthority();
        boolean isAuthor = notice.getAuthor().getId().equals(principal.getId());

        if (role.equals("ROLE_ADMIN") || isAuthor) {
            noticeRepository.delete(notice);
            return ResponseEntity.ok("Notice removed.");
        }

        return ResponseEntity.status(403).body("Unauthorized to delete this notice.");
    }
}
