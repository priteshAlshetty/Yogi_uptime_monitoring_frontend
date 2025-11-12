import React, { useState } from 'react';
import PageHeader from '../../Components/PageHeader/PageHeader'
// import './DownloadReport.css';  // import the CSS file
import './CSS/report.css'
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;


const DownloadReport = () => {
  const [date, setDate] = useState('');

  const handleDownload = async () => {
    if (!date) {
      alert('Please select a date');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/uptime/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(new Blob([blob]));

      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Uptime_Report_${date}.xlsx`);
      document.body.appendChild(link);
      link.click();

      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to download the report. Check console for details.');
    }
  };

  return (
    <>
    <PageHeader title="Report Page" />
    <div className="download-report-container">
      <h2>Download Uptime Report</h2>
      <div className="form-group">
        <label htmlFor="date-input">Select Date:</label>
        <input
          id="date-input"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>
      <button className="download-button" onClick={handleDownload}>Download Report</button>
    </div>
    </>
    
  );
};

export default DownloadReport;
