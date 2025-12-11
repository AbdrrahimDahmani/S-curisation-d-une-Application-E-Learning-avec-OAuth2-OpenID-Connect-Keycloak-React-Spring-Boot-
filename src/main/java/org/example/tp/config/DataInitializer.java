package org.example.tp.config;

import org.example.tp.model.Course;
import org.example.tp.repository.CourseRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initDatabase(CourseRepository courseRepository) {
        return args -> {
            // Create sample courses
            courseRepository.save(new Course(null, 
                "Introduction to Java Programming", 
                "Learn the fundamentals of Java programming language including OOP concepts, collections, and exception handling.",
                "Dr. Smith Johnson",
                40,
                "Beginner"));

            courseRepository.save(new Course(null, 
                "Advanced Spring Boot", 
                "Master Spring Boot framework with microservices architecture, security, and cloud deployment.",
                "Prof. Emily Brown",
                60,
                "Advanced"));

            courseRepository.save(new Course(null, 
                "Web Development with React", 
                "Build modern web applications using React, hooks, context API, and state management.",
                "John Doe",
                50,
                "Intermediate"));

            courseRepository.save(new Course(null, 
                "Database Design and SQL", 
                "Learn database design principles, normalization, SQL queries, and optimization techniques.",
                "Dr. Michael Chen",
                35,
                "Beginner"));

            courseRepository.save(new Course(null, 
                "Cloud Computing with AWS", 
                "Deploy and manage applications on AWS cloud platform with EC2, S3, Lambda, and more.",
                "Sarah Wilson",
                45,
                "Intermediate"));

            System.out.println("✅ Sample courses initialized successfully!");
        };
    }
}
