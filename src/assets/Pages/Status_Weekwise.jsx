// src/components/WeeklyUptimeReport.jsx
import PageHeader from '../../Components/PageHeader/PageHeader'
import React, { useState, useRef } from 'react';
import axios from 'axios';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
} from 'chart.js';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const WeeklyUptimeReport = () => {
  const [startDate, setStartDate] = useState('');
  const [weeklyData, setWeeklyData] = useState(null);
  const [loading, setLoading] = useState(false);
  const reportRef = useRef(null);

  const getEndDate = (start) => {
    const date = new Date(start);
    date.setDate(date.getDate() + 6);
    return date.toISOString().split('T')[0];
  };

  const fetchData = async () => {
    if (!startDate) {
      alert('Please select a start date');
      return;
    }

    setLoading(true);
    try {
     
      const endDate = getEndDate(startDate);
     
      const response = await axios.post(`${API_BASE_URL}/dashboard/uptimebyweek/getdata`, {
        startDate,
        endDate
      });
      setWeeklyData(response.data.weeklyData);
      
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Failed to fetch weekly data');
    } finally {
      setLoading(false);
    }
  };

const downloadPDF = async () => {
  const input = reportRef.current;

  const canvas = await html2canvas(input, {
    scale: 1,
    useCORS: true,
    ignoreElements: (el) => el.classList?.contains('no-print'),
  });

  const imgWidth = 210; // A4 width in mm
  const pageHeight = 297; // A4 height in mm
  const pdf = new jsPDF('p', 'mm', 'a4');

  const canvasHeight = canvas.height;
  const canvasWidth = canvas.width;
  const imgHeight = (canvasHeight * imgWidth) / canvasWidth;
  const canvasPerPageHeight = (canvasWidth * pageHeight) / imgWidth;

  let position = 0;
  let pageCount = 0;

  const timestamp = new Date().toLocaleString();

  while (position < canvasHeight) {
    const pageCanvas = document.createElement('canvas');
    const pageContext = pageCanvas.getContext('2d');

    pageCanvas.width = canvasWidth;
    pageCanvas.height = canvasPerPageHeight;

    pageContext.drawImage(
      canvas,
      0,
      position,
      canvasWidth,
      canvasPerPageHeight,
      0,
      0,
      canvasWidth,
      canvasPerPageHeight
    );

    const pageData = pageCanvas.toDataURL('image/png');

    if (pageCount > 0) {
      pdf.addPage();
      pdf.addImage(pageData, 'PNG', 0, 0, imgWidth, pageHeight);
    } else {
      // First page: Add watermark + title
      pdf.setFontSize(8);
      pdf.setTextColor(150);
      pdf.text(
        'Developed by Multiquadrant Industrial Controls (I) Pvt. Ltd.',
        imgWidth - 10,
        10,
        { align: 'right' }
      );

      pdf.setDrawColor(180);
      pdf.setLineWidth(0.2);
      pdf.line(10, 12, imgWidth - 10, 12);

      pdf.setFontSize(12);
      pdf.setTextColor(0);
      pdf.text(
        `Weekly Uptime Report: ${startDate} to ${getEndDate(startDate)}`,
        imgWidth / 2,
        18,
        { align: 'center' }
      );

      pdf.addImage(pageData, 'PNG', 0, 25, imgWidth, pageHeight - 30);
    }

    // Add watermark (timestamp) to bottom right of each page
    pdf.setFontSize(8);
    pdf.setTextColor(150);
    pdf.text(
      `Report Printed on: ${timestamp}`,
      imgWidth - 10,
      pageHeight - 5,
      { align: 'right' }
    );

    position += canvasPerPageHeight;
    pageCount++;
  }

  pdf.save(`weekly_uptime_${startDate}.pdf`);
};


  const getMachines = () => {
    if (!weeklyData) return [];
    const days = Object.keys(weeklyData).filter(k => k !== 'Total');
    const sampleDay = days[0];
    return Object.keys(weeklyData[sampleDay] || {});
  };

  const renderChart = () => {
    const machines = getMachines();
    const dates = Object.keys(weeklyData).filter(k => k !== 'Total');

    return machines.map(machine => {
      const data = dates.map(date => weeklyData[date][machine]);

      const chartData = {
        labels: dates,
        datasets: [
          {
            label: `${machine} Uptime (hr)`,
            data,
            backgroundColor: 'rgba(75,192,192,0.6)'
          }
        ]
      };

      return (
        <div key={machine} style={{ marginBottom: '40px' }}>
          <h4>{machine} - Weekly Uptime</h4>
          <Bar data={chartData} />
        </div>
      );
    });
  };

  return (
    <div >
       <div><PageHeader title="Weekwise Summary" /></div> 
      <h2>Weekly Machine Uptime Report</h2>

      {/* Date Picker */}
      {/* Date Picker */}
<div style={{ marginBottom: '20px', display: 'flex', gap: '20px', alignItems: 'center' }}>
  {/* Start Date */}
  <label>
    Start Date:&nbsp;
    <input
      type="date"
      value={startDate}
      onChange={e => setStartDate(e.target.value)}
      style={{ padding: '5px' }}
    />
  </label>

  {/* End Date (auto-filled and disabled) */}
  <label>
    End Date:&nbsp;
    <input
      type="date"
      value={startDate ? getEndDate(startDate) : ''}
      disabled
      style={{ padding: '5px', backgroundColor: '#f0f0f0', color: '#555' }}
    />
  </label>

  <button
    onClick={fetchData}
    style={{
      padding: '6px 15px',
      fontSize: '14px',
      backgroundColor: '#2196F3',
      color: '#fff',
      border: 'none',
      borderRadius: '5px',
      cursor: 'pointer'
    }}
  >
    Get Report
  </button>
</div>


      {loading && <p>Loading data...</p>}

      {weeklyData && (
        <div ref={reportRef} style={{ backgroundColor: 'white', padding: '30px' }}>
          <h3 style={{ textAlign: 'start', marginBottom: '20px' }}>
            Report Period: {startDate} to {getEndDate(startDate)}
          </h3>

          {/* Table */}
          <table border="1" cellPadding="10" cellSpacing="0" style={{ width: '100%', marginBottom: '40px' }}>
            <thead>
              <tr style={{ backgroundColor: '#4CAF50', color: 'white' }}>
                <th>Date</th>
                {getMachines().map(machine => (
                  <th key={machine}>{machine}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Object.entries(weeklyData).map(([date, values]) => (
                <tr key={date}>
                  <td><strong>{date}</strong></td>
                  {getMachines().map(machine => (
                    <td key={machine}>{values[machine]?.toFixed(2) ?? '-'}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          {/* Charts */}
          <div className="no-print">
            <h3>Bar Charts</h3>
            {renderChart()}
          </div>

          {/* PDF Download */}
          <button
            className="no-print"
            onClick={downloadPDF}
            style={{
              marginTop: '20px',
              padding: '10px 20px',
              fontSize: '16px',
              backgroundColor: '#4CAF50',
              color: '#fff',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            Download PDF Report
          </button>
        </div>
      )}
    </div>
  );
};

export default WeeklyUptimeReport;
