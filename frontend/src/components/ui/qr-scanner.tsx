"use client";
import React, { useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';

interface QRScannerProps {
  onScanSuccess: (data: string) => void;
}

const QRScanner: React.FC<QRScannerProps> = ({ onScanSuccess }) => {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    // Initialize scanner
    const scanner = new Html5QrcodeScanner(
      "qr-reader",
      { 
        fps: 10, 
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0
      },
      /* verbose= */ false
    );

    scanner.render(
      (decodedText) => {
        onScanSuccess(decodedText);
        // Optional: stop scanner after success or keep it running
      },
      (error) => {
        // console.warn(error);
      }
    );

    scannerRef.current = scanner;

    // Cleanup on unmount
    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(err => console.error("Failed to clear scanner", err));
      }
    };
  }, [onScanSuccess]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative p-2">
      <div id="qr-reader" className="w-full border-none shadow-none" />
      <style jsx global>{`
        #qr-reader {
          border: none !important;
          box-shadow: none !important;
          width: 100% !important;
          font-family: inherit !important;
        }
        #qr-reader__dashboard_section {
          padding: 1.5rem 1rem !important;
          width: 100% !important;
          border: none !important;
          text-align: center !important;
          background: transparent !important;
        }
        #qr-reader__dashboard_section img {
          max-width: 50px !important;
          margin: 0 auto 16px auto !important;
          opacity: 0.7 !important;
          display: block !important;
        }
        #qr-reader__scan_region {
          background: white !important;
          border-radius: 1.5rem !important;
          overflow: hidden !important;
          box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05) !important;
          border: 1px solid rgba(0,0,0,0.05) !important;
        }
        #qr-reader__dashboard_section_csr {
          display: flex !important;
          flex-direction: column !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 8px !important;
        }
        #qr-reader__dashboard_section_csr button {
          background: #025864 !important;
          color: white !important;
          border: none !important;
          padding: 12px 24px !important;
          border-radius: 12px !important;
          font-weight: 800 !important;
          font-size: 13px !important;
          box-shadow: 0 10px 15px -3px rgba(2, 88, 100, 0.2) !important;
          cursor: pointer !important;
          margin: 8px auto !important;
          transition: transform 0.15s ease, opacity 0.15s ease !important;
          letter-spacing: 0.3px !important;
        }
        #qr-reader__dashboard_section_csr button:hover {
          opacity: 0.95 !important;
          transform: scale(1.02) !important;
        }
        #qr-reader__dashboard_section_csr a {
          color: #025864 !important;
          font-weight: 700 !important;
          font-size: 12px !important;
          text-decoration: underline !important;
          text-underline-offset: 4px !important;
          margin-top: 8px !important;
          display: inline-block !important;
        }
        #qr-reader__status_span {
           font-size: 10px !important;
           font-weight: 800 !important;
           color: #94a3b8 !important;
           text-transform: uppercase !important;
           letter-spacing: 1px !important;
           display: block !important;
           margin-top: 8px !important;
        }
        #qr-reader input[type="file"] {
          display: block !important;
          width: 90% !important;
          max-width: 280px !important;
          margin: 12px auto !important;
          padding: 8px !important;
          background: #f8fafc !important;
          border: 2px dashed #025864 !important;
          border-radius: 12px !important;
          font-size: 11px !important;
          font-weight: 700 !important;
          color: #334155 !important;
          cursor: pointer !important;
        }
        #qr-reader input[type="file"]::file-selector-button {
          background: #025864 !important;
          color: white !important;
          border: none !important;
          padding: 6px 12px !important;
          border-radius: 8px !important;
          font-weight: 800 !important;
          font-size: 11px !important;
          cursor: pointer !important;
          margin-right: 10px !important;
          transition: opacity 0.15s ease !important;
        }
        #qr-reader input[type="file"]::file-selector-button:hover {
          opacity: 0.9 !important;
        }
      `}</style>
    </div>
  );
};

export default QRScanner;
