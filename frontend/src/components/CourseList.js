import React from "react";

const CourseList = ({ courses, isLoading, error }) => {
  if (isLoading) {
    return <div className="loading">⏳ Chargement des cours...</div>;
  }

  if (error) {
    return <div className="error">❌ Erreur: {error}</div>;
  }

  if (!courses || courses.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📚</div>
        <h3>Aucun cours disponible</h3>
        <p>Il n'y a pas encore de cours dans la plateforme.</p>
      </div>
    );
  }

  return (
    <div className="courses-grid">
      {courses.map((course) => (
        <div key={course.id} className="course-card">
          <h3 className="course-title">{course.title}</h3>
          <p className="course-description">{course.description}</p>
          <div className="course-meta">
            <span className="course-instructor">👨‍🏫 {course.instructor}</span>
            <span>⏱️ {course.duration}h</span>
            <span className="course-level">{course.level}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default CourseList;
