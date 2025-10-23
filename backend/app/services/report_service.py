"""
Report Generation Service
"""

import pandas as pd
import json
from datetime import datetime
from typing import Dict
from fpdf import FPDF
from sqlalchemy.orm import Session

from app.models.user import Analysis


def generate_csv_report(analysis: Analysis, filepath: str) -> Dict:
    """Generate CSV report from analysis results"""
    
    if not analysis.results_filepath:
        raise ValueError("Analysis results not available")
    
    # Load results
    df = pd.read_csv(analysis.results_filepath)
    
    # Filter only anomalies
    anomalies_df = df[df['is_anomaly'] == True]
    
    # Save to CSV
    anomalies_df.to_csv(filepath, index=False)
    
    summary = {
        "total_records": len(df),
        "anomalies_included": len(anomalies_df)
    }
    
    return summary


def generate_json_report(analysis: Analysis, filepath: str, db: Session) -> Dict:
    """Generate JSON report from analysis results"""
    
    if not analysis.results_filepath:
        raise ValueError("Analysis results not available")
    
    # Load results
    df = pd.read_csv(analysis.results_filepath)
    anomalies_df = df[df['is_anomaly'] == True]
    
    # Create report structure
    report = {
        "analysis_id": analysis.id,
        "system_id": analysis.system_id,
        "generated_at": datetime.utcnow().isoformat(),
        "model_type": analysis.model_type,
        "summary": {
            "total_records_analyzed": analysis.total_records_analyzed,
            "anomalies_detected": analysis.anomalies_detected,
            "anomaly_percentage": analysis.anomaly_percentage,
            "spike_count": analysis.spike_count,
            "drop_count": analysis.drop_count,
            "theft_count": analysis.theft_count,
            "avg_anomaly_score": analysis.avg_anomaly_score,
            "max_anomaly_score": analysis.max_anomaly_score,
            "min_anomaly_score": analysis.min_anomaly_score
        },
        "anomalies": anomalies_df.to_dict(orient='records')
    }
    
    # Save to JSON
    with open(filepath, 'w') as f:
        json.dump(report, f, indent=2, default=str)
    
    summary = {
        "total_records": len(df),
        "anomalies_included": len(anomalies_df)
    }
    
    return summary


def generate_pdf_report(analysis: Analysis, filepath: str, db: Session) -> Dict:
    """Generate PDF report from analysis results"""
    
    from app.models.user import DataUpload, User
    
    # Get related data
    upload = db.query(DataUpload).filter(DataUpload.id == analysis.upload_id).first()
    user = db.query(User).filter(User.id == analysis.user_id).first()
    
    # Create PDF
    pdf = FPDF()
    pdf.add_page()
    
    # Title
    pdf.set_font("Arial", "B", 20)
    pdf.cell(0, 10, "FlowTrack Anomaly Detection Report", ln=True, align="C")
    pdf.ln(10)
    
    # Report Information
    pdf.set_font("Arial", "B", 12)
    pdf.cell(0, 8, "Report Information", ln=True)
    pdf.set_font("Arial", "", 10)
    pdf.cell(0, 6, f"Generated: {datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S')}", ln=True)
    pdf.cell(0, 6, f"Analysis ID: {analysis.id}", ln=True)
    pdf.cell(0, 6, f"System ID: {analysis.system_id}", ln=True)
    if upload:
        pdf.cell(0, 6, f"Meter Name: {upload.meter_name or 'N/A'}", ln=True)
        pdf.cell(0, 6, f"Meter Address: {upload.meter_address or 'N/A'}", ln=True)
    pdf.ln(5)
    
    # Analysis Summary
    pdf.set_font("Arial", "B", 12)
    pdf.cell(0, 8, "Analysis Summary", ln=True)
    pdf.set_font("Arial", "", 10)
    pdf.cell(0, 6, f"Model Type: {analysis.model_type.upper()}", ln=True)
    pdf.cell(0, 6, f"Total Records Analyzed: {analysis.total_records_analyzed:,}", ln=True)
    pdf.cell(0, 6, f"Anomalies Detected: {analysis.anomalies_detected:,}", ln=True)
    pdf.cell(0, 6, f"Anomaly Percentage: {analysis.anomaly_percentage:.2f}%", ln=True)
    pdf.ln(5)
    
    # Anomaly Breakdown
    pdf.set_font("Arial", "B", 12)
    pdf.cell(0, 8, "Anomaly Breakdown", ln=True)
    pdf.set_font("Arial", "", 10)
    pdf.cell(0, 6, f"Spikes Detected: {analysis.spike_count}", ln=True)
    pdf.cell(0, 6, f"Drops Detected: {analysis.drop_count}", ln=True)
    pdf.cell(0, 6, f"Theft Indicators: {analysis.theft_count}", ln=True)
    pdf.ln(5)
    
    # Severity Scores
    pdf.set_font("Arial", "B", 12)
    pdf.cell(0, 8, "Severity Scores", ln=True)
    pdf.set_font("Arial", "", 10)
    pdf.cell(0, 6, f"Average Anomaly Score: {analysis.avg_anomaly_score:.4f}" if analysis.avg_anomaly_score else "N/A", ln=True)
    pdf.cell(0, 6, f"Maximum Anomaly Score: {analysis.max_anomaly_score:.4f}" if analysis.max_anomaly_score else "N/A", ln=True)
    pdf.cell(0, 6, f"Minimum Anomaly Score: {analysis.min_anomaly_score:.4f}" if analysis.min_anomaly_score else "N/A", ln=True)
    pdf.ln(10)
    
    # Recommendations
    pdf.set_font("Arial", "B", 12)
    pdf.cell(0, 8, "Recommendations", ln=True)
    pdf.set_font("Arial", "", 10)
    
    if analysis.anomaly_percentage > 10:
        pdf.multi_cell(0, 6, "- HIGH ALERT: Anomaly rate exceeds 10%. Immediate investigation recommended.")
    elif analysis.anomaly_percentage > 5:
        pdf.multi_cell(0, 6, "- MODERATE ALERT: Anomaly rate is elevated. Monitor closely.")
    else:
        pdf.multi_cell(0, 6, "- NORMAL: Anomaly rate is within acceptable range.")
    
    if analysis.theft_count > 0:
        pdf.multi_cell(0, 6, f"- {analysis.theft_count} potential theft indicators detected. Priority investigation required.")
    
    if analysis.spike_count > 10:
        pdf.multi_cell(0, 6, f"- {analysis.spike_count} consumption spikes detected. Check for equipment issues.")
    
    # Footer
    pdf.ln(15)
    pdf.set_font("Arial", "I", 8)
    pdf.cell(0, 6, "This report was automatically generated by FlowTrack Anomaly Detection System", ln=True, align="C")
    pdf.cell(0, 6, "For questions or concerns, please contact your system administrator", ln=True, align="C")
    
    # Save PDF
    pdf.output(filepath)
    
    summary = {
        "pages": pdf.page_no(),
        "anomalies_detected": analysis.anomalies_detected
    }
    
    return summary
