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

const YearlyUptimeReport = () => {
  const [year, setYear] = useState('');
  const [yearlyData, setYearlyData] = useState([]);
  const [loading, setLoading] = useState(false);
  const reportRef = useRef(null);

  const fetchData = async () => {
    if (!year) {
      alert('Please enter a year');
      return;
    }

    setLoading(true);
    try {
      
      const response = await axios.post(`${API_BASE_URL}/dashboard/uptimebyyear/getdata`, {
        year
      });
      setYearlyData(response.data.yearlyData || []);
    } catch (error) {
      console.error('Error fetching yearly data:', error);
      alert('Failed to fetch yearly data');
    } finally {
      setLoading(false);
    }
  };

 const downloadPDF = async () => {
  const input = reportRef.current;

  const canvas = await html2canvas(input, {
    scale: 1,
    useCORS: true,
    ignoreElements: el => el.classList?.contains('no-print'),
  });

  const imgWidth = 210;
  const pageHeight = 297;
  const pdf = new jsPDF('p', 'mm', 'a4');

  const canvasHeight = canvas.height;
  const canvasWidth = canvas.width;
  const imgHeight = (canvasHeight * imgWidth) / canvasWidth;
  const canvasPerPageHeight = (canvasWidth * pageHeight) / imgWidth;

  let position = 0;
  let pageCount = 0;

  const printedOn = new Date();
  const formattedTimestamp = printedOn.toLocaleString();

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
      // First page with header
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
        `Yearly Uptime Report: ${year}`,
        imgWidth / 2,
        18,
        { align: 'center' }
      );

      pdf.addImage(pageData, 'PNG', 0, 25, imgWidth, pageHeight - 30);
    }

    // ✅ Add "Report Printed on" watermark to bottom right
    pdf.setFontSize(8);
    pdf.setTextColor(150);
    pdf.text(
      `Report Printed on: ${formattedTimestamp}`,
      imgWidth - 10,
      pageHeight - 5,
      { align: 'right' }
    );

    position += canvasPerPageHeight;
    pageCount++;
  }

  pdf.save(`yearly_uptime_${year}.pdf`);
};


  const renderChart = () => {
    const labels = yearlyData.map(machine => machine.Machine_Name);
    const data = yearlyData.map(machine => machine.Uptime_Hr);

    const chartData = {
      labels,
      datasets: [
        {
          label: 'Uptime (Hours)',
          data,
          backgroundColor: 'rgba(54, 162, 235, 0.6)'
        }
      ]
    };

    return (
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <Bar data={chartData} />
      </div>
    );
  };

  return (
    <div >
       <div><PageHeader title="Yearwise Summary" /></div> 
      <h2>Yearly Machine Uptime Report</h2>

      {/* Year Input */}
      <div style={{ marginBottom: '20px', display: 'flex', gap: '20px', alignItems: 'center' }}>
        <label>
          Year:&nbsp;
          <input
            type="number"
            value={year}
            onChange={e => setYear(e.target.value)}
            placeholder="e.g. 2025"
            style={{ padding: '5px' }}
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

      {yearlyData.length > 0 && (
        <div ref={reportRef} style={{ backgroundColor: 'white', padding: '30px' }}>
          <h3 style={{ textAlign: 'start', marginBottom: '20px' }}>
            Report Year: {year}
          </h3>

          {/* Table */}
          <table border="1" cellPadding="10" cellSpacing="0" style={{ width: '100%', marginBottom: '40px' }}>
            <thead>
              <tr style={{ backgroundColor: '#4CAF50', color: 'white' }}>
                <th>Machine Name</th>
                <th>Year</th>
                <th>Uptime (Min)</th>
                <th>Uptime (Hr)</th>
                <th>Total Hr (HH:MM)</th>
              </tr>
            </thead>
            <tbody>
              {yearlyData.map((machine, index) => (
                <tr key={index}>
                  <td>{machine.Machine_Name}</td>
                  <td>{machine.Year}</td>
                  <td>{machine.Uptime_Min.toFixed(2)}</td>
                  <td>{machine.Uptime_Hr.toFixed(2)}</td>
                  <td>{machine.Total_Hr}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Chart */}
          <div className="no-print">
            <h3>Bar Chart</h3>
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

export default YearlyUptimeReport;
