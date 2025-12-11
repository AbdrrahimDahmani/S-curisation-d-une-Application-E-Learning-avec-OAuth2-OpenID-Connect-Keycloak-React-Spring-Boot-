package org.example.tp.controller;

import org.example.tp.dto.CourseRequest;
import org.example.tp.model.Course;
import org.example.tp.repository.CourseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:3000")
public class CourseController {

    @Autowired
    private CourseRepository courseRepository;

    /**
     * GET /api/courses - Accessible to STUDENT and ADMIN
     */
    @GetMapping("/courses")
    @PreAuthorize("hasAnyRole('STUDENT', 'ADMIN')")
    public ResponseEntity<List<Course>> getAllCourses() {
        List<Course> courses = courseRepository.findAll();
        return ResponseEntity.ok(courses);
    }

    /**
     * POST /api/courses - Reserved for ADMIN only
     */
    @PostMapping("/courses")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Course> createCourse(@RequestBody CourseRequest request) {
        Course course = new Course();
        course.setTitle(request.getTitle());
        course.setDescription(request.getDescription());
        course.setInstructor(request.getInstructor());
        course.setDuration(request.getDuration());
        course.setLevel(request.getLevel());
        
        Course savedCourse = courseRepository.save(course);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedCourse);
    }

    /**
     * GET /api/me - Returns JWT claims and user information
     */
    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> getCurrentUser(Authentication authentication) {
        Map<String, Object> userInfo = new HashMap<>();
        
        if (authentication.getPrincipal() instanceof Jwt jwt) {
            // Extract basic claims
            userInfo.put("sub", jwt.getSubject());
            userInfo.put("name", jwt.getClaimAsString("name"));
            userInfo.put("given_name", jwt.getClaimAsString("given_name"));
            userInfo.put("family_name", jwt.getClaimAsString("family_name"));
            userInfo.put("email", jwt.getClaimAsString("email"));
            userInfo.put("preferred_username", jwt.getClaimAsString("preferred_username"));
            
            // Extract all roles from authorities
            List<String> roles = authentication.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .collect(Collectors.toList());
            userInfo.put("roles", roles);
            
            // Add realm_access roles
            Map<String, Object> realmAccess = jwt.getClaimAsMap("realm_access");
            if (realmAccess != null) {
                userInfo.put("realm_roles", realmAccess.get("roles"));
            }
            
            // Add resource_access
            Map<String, Object> resourceAccess = jwt.getClaimAsMap("resource_access");
            if (resourceAccess != null) {
                userInfo.put("resource_access", resourceAccess);
            }
        }
        
        return ResponseEntity.ok(userInfo);
    }
}
