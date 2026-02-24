// EnquiryReport.js
import React, { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const EnquiryReport = () => {
    const [enquiries, setEnquiries] = useState([]);

    useEffect(() => {
        const fetchEnquiries = async () => {
            try {
                const res = await fetch('http://localhost:5000/api/enquiry/enquiryreport');
                const data = await res.json();
                if (res.ok) setEnquiries(data);
                else alert(data.error || 'Failed to fetch enquiries');
            } catch (err) {
                console.error(err);
                alert('Error fetching enquiry report');
            }
        };
        fetchEnquiries();
    }, []);

    const formatEnquiries = () =>
        enquiries.map((enq, index) => ({
            SNo: index + 1,
            PostTitle: enq.postId?.title || 'N/A',
            Name: enq.name,
            Contact: enq.contact,
            City: enq.city,
            State: enq.state,
            CreatedAt: new Date(enq.createdAt).toLocaleString()
        }));

    const downloadExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(formatEnquiries());
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Enquiry Report');
        XLSX.writeFile(workbook, 'Enquiry_Report.xlsx');
    };

    const downloadPDF = () => {
        const doc = new jsPDF();
        doc.text('Enquiry Report', 14, 15);
        const tableColumn = ['S.No', 'Post Title', 'Name', 'Contact', 'City', 'State', 'Date'];
        const tableRows = enquiries.map((enq, i) => [
            i + 1,
            enq.postId?.title || 'N/A',
            enq.name,
            enq.contact,
            enq.city,
            enq.state,
            new Date(enq.createdAt).toLocaleString()
        ]);
        doc.autoTable({ head: [tableColumn], body: tableRows, startY: 20 });
        doc.save('Enquiry_Report.pdf');
    };

    const downloadCSV = () => {
        const rows = formatEnquiries();
        const header = Object.keys(rows[0]).join(',');
        const csv = rows.map(row => Object.values(row).map(v => `"${v}"`).join(',')).join('\n');
        const csvData = `${header}\n${csv}`;
        const blob = new Blob([csvData], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = 'Enquiry_Report.csv';
        a.click();
        window.URL.revokeObjectURL(url);
    };

    return (
        <div className="container mt-5">
            <h3 className="mb-4 text-center">Enquiry Report</h3>
            <div className="dropdown mb-3">
                <button className="btn btn-primary dropdown-toggle" type="button" data-bs-toggle="dropdown">
                    Download Report
                </button>
                <ul className="dropdown-menu">
                    <li><button className="dropdown-item" onClick={downloadExcel}>Download as Excel</button></li>
                    <li><button className="dropdown-item" onClick={downloadPDF}>Download as PDF</button></li>
                    <li><button className="dropdown-item" onClick={downloadCSV}>Download as CSV</button></li>
                </ul>
            </div>
            <div className="table-responsive">
                <table className="table table-bordered table-hover">
                    <thead className="table-dark">
                        <tr>
                            <th>#</th>
                            <th>Post Title</th>
                            <th>Name</th>
                            <th>Contact</th>
                            <th>City</th>
                            <th>State</th>
                            <th>Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {enquiries.map((enq, idx) => (
                            <tr key={enq._id}>
                                <td>{idx + 1}</td>
                                <td>{enq.postId?.title || 'N/A'}</td>
                                <td>{enq.name}</td>
                                <td>{enq.contact}</td>
                                <td>{enq.city}</td>
                                <td>{enq.state}</td>
                                <td>{new Date(enq.createdAt).toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default EnquiryReport;
