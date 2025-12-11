import React, { useState } from "react";
import { courseAPI } from "../api";

const CourseManagement = ({ onCourseAdded }) => {
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    instructor: "",
    duration: "",
    level: "Beginner",
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await courseAPI.createCourse({
        ...formData,
        duration: parseInt(formData.duration),
      });

      // Reset form
      setFormData({
        title: "",
        description: "",
        instructor: "",
        duration: "",
        level: "Beginner",
      });
      setIsFormVisible(false);

      // Notify parent component
      if (onCourseAdded) {
        onCourseAdded(response.data);
      }
    } catch (err) {
      if (err.response?.status === 403) {
        setError(
          "Accès refusé. Seuls les administrateurs peuvent ajouter des cours."
        );
      } else if (err.response?.status === 401) {
        setError("Session expirée. Veuillez vous reconnecter.");
      } else {
        setError(
          "Erreur lors de l'ajout du cours: " +
            (err.response?.data?.message || err.message)
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setIsFormVisible(false);
    setError(null);
    setFormData({
      title: "",
      description: "",
      instructor: "",
      duration: "",
      level: "Beginner",
    });
  };

  return (
    <div>
      {!isFormVisible ? (
        <button className="btn btn-add" onClick={() => setIsFormVisible(true)}>
          ➕ Ajouter un nouveau cours
        </button>
      ) : (
        <form className="course-form" onSubmit={handleSubmit}>
          {error && <div className="error">{error}</div>}

          <div className="form-group">
            <label className="form-label">Titre du cours *</label>
            <input
              type="text"
              name="title"
              className="form-input"
              value={formData.title}
              onChange={handleInputChange}
              required
              placeholder="Ex: Introduction à React"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea
              name="description"
              className="form-textarea"
              value={formData.description}
              onChange={handleInputChange}
              required
              placeholder="Décrivez le contenu du cours..."
            />
          </div>

          <div className="form-group">
            <label className="form-label">Instructeur *</label>
            <input
              type="text"
              name="instructor"
              className="form-input"
              value={formData.instructor}
              onChange={handleInputChange}
              required
              placeholder="Ex: Dr. Jean Dupont"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Durée (heures) *</label>
            <input
              type="number"
              name="duration"
              className="form-input"
              value={formData.duration}
              onChange={handleInputChange}
              required
              min="1"
              placeholder="Ex: 40"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Niveau *</label>
            <select
              name="level"
              className="form-select"
              value={formData.level}
              onChange={handleInputChange}
              required
            >
              <option value="Beginner">Débutant</option>
              <option value="Intermediate">Intermédiaire</option>
              <option value="Advanced">Avancé</option>
            </select>
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? "⏳ Ajout en cours..." : "✅ Ajouter le cours"}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleCancel}
              disabled={isSubmitting}
            >
              ❌ Annuler
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default CourseManagement;
