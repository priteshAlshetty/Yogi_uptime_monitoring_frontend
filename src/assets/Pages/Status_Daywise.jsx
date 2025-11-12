// src/components/UptimeReport.jsx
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
  Legend,
  ArcElement
} from 'chart.js';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend, ArcElement);

const UptimeReport = () => {
  const [data, setData] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [loading, setLoading] = useState(false);
  const reportRef = useRef(null);

  const fetchData = async () => {
    if (!selectedDate) {
      alert('Please select a date');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/dashboard/uptimebydate/getdata`, {
        date: selectedDate
      });
      setData(response.data.dailyData);
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

const downloadPDF = async () => {
  const input = reportRef.current;

  const canvas = await html2canvas(input, {
    scale: 1,
    useCORS: true,
    ignoreElements: (element) => {
      return element.classList?.contains('no-print'); // 👈 ignore this class
    }
  });

  const imgData = canvas.toDataURL('image/png');

  const pdf = new jsPDF();
  const imgProps = pdf.getImageProperties(imgData);
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

  // Watermark
  pdf.setFontSize(8);
  pdf.setTextColor(150);
 pdf.text('Developed by Multiquadrant Industrial Controls (I) Pvt. Ltd.', pdfWidth - 10, 10, { align: 'right' });
const lineY = 12; // Y position just below the text
pdf.setDrawColor(180); // light gray
pdf.setLineWidth(0.2); // thin line
pdf.line(10, lineY, pdfWidth - 10, lineY); // full width line with 10px margins


  // Report Date
  pdf.setFontSize(14);
  pdf.setTextColor(0);
  pdf.text(`Report Date: ${selectedDate}`, pdfWidth / 2, 18, { align: 'center' });

  // PDF image content
  pdf.addImage(imgData, 'PNG', 0, 25, pdfWidth, pdfHeight);

  pdf.save(`uptime_report_${selectedDate}.pdf`);
};


  const labels = data.map(item => item.Machine_Id);
  const uptimeMins = data.map(item => item.Uptime_min);
  const uptimeHrs = data.map(item => item.Uptime_hr);

  const barData = {
    labels,
    datasets: [
      {
        label: 'Uptime (Minutes)',
        data: uptimeMins,
        backgroundColor: 'rgba(194, 14, 134, 0.84)',
        borderColor: 'blue',
        borderWidth: 1,
      }
    ]
  };



  return (
    <div className="uptime-report" >
      <div><PageHeader title="Daywise Summary" /></div> 
      <h2>Machine Uptime Report</h2>

      {/* Date Input */}
      <div style={{ marginBottom: '20px' }}>
        <label style={{ marginRight: '10px' }}>
          Select Date:
          <input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            style={{ marginLeft: '10px', padding: '5px' }}
          />
        </label>
        <button
          onClick={fetchData}
          style={{
            marginLeft: '20px',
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

     {data.length > 0 && (
  <div ref={reportRef} style={{ padding: '40px', backgroundColor: 'white' }}>
    <h3 style={{ textAlign: 'start', marginBottom: '20px' }}>
  Report Date: {selectedDate}
</h3>


          {/* Table */}
          <table border="1" cellPadding="10" cellSpacing="0" style={{ width: '100%', marginTop: '20px' }}>
            <thead>
              <tr style={{ backgroundColor: '#44940fff' }}>
                <th>Machine ID</th>
                <th>Uptime (min)</th>
                <th>Uptime (hr)</th>
                <th>Total Time</th>
              </tr>
            </thead>
            <tbody>
              {data.map((machine, index) => (
                <tr key={index}>
                  <td>{machine.Machine_Id}</td>
                  <td>{machine.Uptime_min}</td>
                  <td>{machine.Uptime_hr}</td>
                  <td>{machine.Total_hr}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Charts */}
         {/* Charts */}
<div  style={{ marginTop: '40px' }}>
  <h3>Bar Chart - Uptime in Minutes</h3>
  <Bar data={barData} />
</div>


         <button
  className="no-print"
  onClick={downloadPDF}
  style={{
    marginTop: '40px',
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

export default UptimeReport;
