import React from "react";
import { useLanguage } from "../contexts/LanguageContext";

function Help() {
  const { t } = useLanguage();
  const faqs = [
    {
      question: "How do I submit a complaint?",
      answer: "Click on 'Place a Request' from the homepage, fill out the form with your issue details, and submit. You'll receive a complaint ID to track your request."
    },
    {
      question: "How can I track my complaint?",
      answer: "Use the 'Track Request' feature and enter your complaint ID (e.g., CMP1234) to see the current status and progress."
    },
    {
      question: "What categories of issues can I report?",
      answer: "You can report issues related to Water, Electricity, Roads, Healthcare, Education, Sanitation, Safety & Security, and Environment."
    },
    {
      question: "How long does it take to resolve complaints?",
      answer: "Response times vary by category. Healthcare issues are prioritized (avg 1.5h), while infrastructure issues may take longer (2-5 hours average)."
    },
    {
      question: "Can I submit complaints anonymously?",
      answer: "Yes, providing your name and contact information is optional. However, providing contact details helps authorities reach you for updates."
    },
    {
      question: "What should I do in case of emergencies?",
      answer: "For life-threatening emergencies, call emergency services immediately. Use GramSeva for non-emergency village infrastructure and service issues."
    }
  ];

  return (
    <div style={{background: '#f8f9fa', minHeight: '100vh', paddingTop: '2rem'}}>
      <div className="container">
        {/* Header */}
        <div style={{
          background: 'white',
          padding: '2rem',
          borderRadius: '12px',
          marginBottom: '2rem',
          boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
          textAlign: 'center'
        }}>
          <h1 style={{textAlign: 'center', marginBottom: '2rem', color: '#2d5016'}}>
          {t('helpSupport')}
        </h1>
          <p style={{color: '#666'}}>Find answers to common questions about GramSeva</p>
        </div>

        {/* Quick Actions */}
        <div style={{
          background: 'linear-gradient(135deg, #c8d5b9 0%, #a8c090 100%)',
          padding: '2rem',
          borderRadius: '12px',
          marginBottom: '2rem'
        }}>
          <h3 style={{textAlign: 'center', color: '#2d5016', marginBottom: '2rem'}}>Quick Actions</h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '1rem'
          }}>
            <a href="/complaint" className="btn btn-primary" style={{
              padding: '1.5rem',
              textAlign: 'center',
              borderRadius: '12px',
              textDecoration: 'none'
            }}>
              📝 Submit New Complaint
            </a>
            <a href="/track" className="btn btn-secondary" style={{
              padding: '1.5rem',
              textAlign: 'center',
              borderRadius: '12px',
              textDecoration: 'none'
            }}>
              🔍 Track Existing Request
            </a>
            <a href="/dashboard" className="btn btn-primary" style={{
              padding: '1.5rem',
              textAlign: 'center',
              borderRadius: '12px',
              textDecoration: 'none'
            }}>
              🏛️ Authority Dashboard
            </a>
          </div>
        </div>

        {/* FAQ Section */}
        <div style={{
          background: 'white',
          padding: '2rem',
          borderRadius: '12px',
          boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{color: '#2d5016', marginBottom: '1.5rem'}}>❓ {t('frequentlyAskedQuestions')}</h3>
          <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
            {faqs.map((faq, index) => (
              <div key={index} style={{
                border: '1px solid #e9ecef',
                borderRadius: '8px',
                overflow: 'hidden'
              }}>
                <div style={{
                  background: '#f8f9fa',
                  padding: '1rem',
                  borderBottom: '1px solid #e9ecef'
                }}>
                  <h4 style={{color: '#333', margin: 0}}>{faq.question}</h4>
                </div>
                <div style={{padding: '1rem'}}>
                  <p style={{color: '#666', margin: 0, lineHeight: '1.6'}}>{faq.answer}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Contact Information */}
        <div style={{
          background: 'white',
          padding: '2rem',
          borderRadius: '12px',
          marginTop: '2rem',
          boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{color: '#2d5016', marginBottom: '1.5rem'}}>📞 {t('contactSupport')}</h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '2rem'
          }}>
            <div style={{textAlign: 'center'}}>
              <div style={{fontSize: '2rem', marginBottom: '1rem'}}>📧</div>
              <h4 style={{color: '#333', marginBottom: '0.5rem'}}>Email Support</h4>
              <p style={{color: '#666'}}>support@gramseva.gov.in</p>
            </div>
            <div style={{textAlign: 'center'}}>
              <div style={{fontSize: '2rem', marginBottom: '1rem'}}>📱</div>
              <h4 style={{color: '#333', marginBottom: '0.5rem'}}>Phone Support</h4>
              <p style={{color: '#666'}}>1800-XXX-GRAM (4726)</p>
            </div>
            <div style={{textAlign: 'center'}}>
              <div style={{fontSize: '2rem', marginBottom: '1rem'}}>🕒</div>
              <h4 style={{color: '#333', marginBottom: '0.5rem'}}>Office Hours</h4>
              <p style={{color: '#666'}}>Mon-Fri: 9 AM - 6 PM</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Help;
