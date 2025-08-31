import React, { useState } from "react";
import axios from "axios";
import { useLanguage } from "../contexts/LanguageContext";
import "./ComplaintForm.css";

function ComplaintForm() {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    name: "",
    contact: "",
    category: "",
    description: "",
    location: "",
    urgency: "Medium"
  });
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(null);

  const serviceCategories = [
    { value: "Water", label: "💧 Water Supply", description: "Water shortage, quality issues, pipe leaks" },
    { value: "Electricity", label: "⚡ Electricity", description: "Power outages, street lights, electrical issues" },
    { value: "Roads", label: "🛣️ Roads", description: "Potholes, road damage, construction needs" },
    { value: "Healthcare", label: "❤️ Healthcare", description: "Medical facilities, ambulance services" },
    { value: "Education", label: "🎓 Education", description: "School facilities, teacher issues" },
    { value: "Sanitation", label: "🧹 Sanitation", description: "Waste management, cleanliness issues" },
    { value: "Safety & Security", label: "🛡️ Safety & Security", description: "Crime, safety concerns, security" },
    { value: "Environment", label: "🌿 Environment", description: "Pollution, tree cutting, environmental issues" }
  ];

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    setPhoto(file);
    
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setPhotoPreview(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const submitData = new FormData();
    Object.keys(formData).forEach(key => {
      submitData.append(key, formData[key]);
    });
    if (photo) submitData.append("photo", photo);

    try {
      const res = await axios.post("/api/complaints", submitData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      setSubmitSuccess({
        complaintId: res.data.complaint.complaintId,
        message: "Complaint submitted successfully!"
      });
      
      // Reset form
      setFormData({
        name: "",
        contact: "",
        category: "",
        description: "",
        location: "",
        urgency: "Medium"
      });
      setPhoto(null);
      setPhotoPreview(null);
      
    } catch (err) {
      console.error("Error submitting complaint:", err);
      alert("Submission failed: " + (err.response?.data?.error || err.message));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitSuccess) {
    return (
      <div className="container" style={{paddingTop: '2rem'}}>
        <div className="form-container" style={{textAlign: 'center'}}>
          <div style={{fontSize: '4rem', marginBottom: '1rem'}}>✅</div>
          <h2 style={{color: '#27ae60', marginBottom: '1rem'}}>{t('complaintSubmittedSuccess')}</h2>
          <p style={{fontSize: '1.1rem', marginBottom: '1rem'}}>
            {t('complaintId')}: <strong style={{color: '#2d5016'}}>{submitSuccess.complaintId}</strong>
          </p>
          <p style={{fontSize: '0.9rem', color: '#666'}}>
            {t('saveIdForTracking')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{paddingTop: '2rem'}}>
      <div className="form-container">
        <h2>{t('submitComplaint')}</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">{t('yourName')}</label>
            <input
              type="text"
              id="name"
              name="name"
              className="form-control"
              placeholder="Enter your name or leave blank for anonymous"
              value={formData.name}
              onChange={handleInputChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="contact">{t('contactInfo')}</label>
            <input
              type="text"
              id="contact"
              name="contact"
              className="form-control"
              placeholder="Phone number or email for updates"
              value={formData.contact}
              onChange={handleInputChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="category">{t('category')} *</label>
            <select
              id="category"
              name="category"
              className="form-control"
              value={formData.category}
              onChange={handleInputChange}
              required
            >
              <option value="">{t('selectCategory')}</option>
              {serviceCategories.map((cat, index) => (
                <option key={index} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
            {formData.category && (
              <small style={{color: '#666', fontSize: '0.9rem'}}>
                {serviceCategories.find(c => c.value === formData.category)?.description}
              </small>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="description">{t('description')} *</label>
            <textarea
              id="description"
              name="description"
              className="form-control textarea"
              placeholder={t('describeComplaint')}
              value={formData.description}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="location">{t('location')} *</label>
            <input
              type="text"
              id="location"
              name="location"
              className="form-control"
              placeholder={t('enterLocation')}
              value={formData.location}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="urgency">{t('priority')}</label>
            <select
              id="urgency"
              name="urgency"
              className="form-control"
              value={formData.urgency}
              onChange={handleInputChange}
            >
              <option value="Low">🟢 Low - Can wait a few days</option>
              <option value="Medium">🟡 Medium - Should be addressed soon</option>
              <option value="High">🔴 High - Urgent, needs immediate attention</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="photo">{t('uploadPhoto')}</label>
            <input
              type="file"
              id="photo"
              className="form-control"
              accept="image/*"
              onChange={handlePhotoChange}
            />
            {photoPreview && (
              <div style={{marginTop: '1rem', textAlign: 'center'}}>
                <img 
                  src={photoPreview} 
                  alt="Preview" 
                  style={{
                    maxWidth: '300px',
                    maxHeight: '200px',
                    borderRadius: '8px',
                    border: '2px solid #e9ecef'
                  }}
                />
              </div>
            )}
          </div>

          <button type="submit" className={`submit-btn ${isSubmitting ? 'loading' : ''}`} disabled={isSubmitting}>
            {isSubmitting ? t('submitting') : t('submitComplaint')}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ComplaintForm;
