import PDFDocument from "pdfkit";

/**
 * Generates an Institutional-Grade Tax Report PDF with FIFO Gains
 */
export const generateTaxPDF = (address, data) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        margin: 50,
        size: "A4",
        bufferPages: true,
      });

      const chunks = [];
      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", (err) => reject(err));

      const colors = {
        primary: "#4f46e5",    // Brand Indigo
        secondary: "#0f172a",  // Dark Slate
        accent: "#10b981",     // Success Emerald
        liability: "#ef4444",  // Liability Red
        border: "#e2e8f0",
        textMain: "#1e293b",
        textDim: "#64748b",
        bgLight: "#f8fafc",
      };

      const drawHeader = () => {
        doc.save();
        doc.rect(0, 0, 612, 60).fill(colors.primary);
        doc.fillColor("#ffffff")
           .font("Helvetica-Bold").fontSize(18).text("CRYPTOSENSE", 50, 20, { characterSpacing: 2 })
           .font("Helvetica").fontSize(7).text("OFFICIAL FIFO AUDIT RECONCILIATION", 50, 40, { characterSpacing: 1.5 });
        
        doc.fillColor("#ffffff").fontSize(8)
           .font("Helvetica").text("STATUS", 420, 20, { align: "right", width: 142 })
           .font("Helvetica-Bold").fontSize(11).text("VERIFIED PRO", 420, 32, { align: "right", width: 142 });
        doc.restore();
      };

      const drawFooter = (pageNo, total) => {
        doc.save();
        doc.moveTo(50, 800).lineTo(562, 800).lineWidth(0.5).strokeColor(colors.border).stroke();
        doc.fillColor(colors.textDim).fontSize(8)
           .text("Calculation Method: FIFO (First-In-First-Out) • Section 115BBH Compliant", 50, 812)
           .font("Helvetica-Bold").text(`PAGE ${pageNo} / ${total}`, 450, 812, { align: "right", width: 112 });
        doc.restore();
      };

      drawHeader();

      doc.fillColor(colors.secondary).font("Helvetica-Bold").fontSize(28).text("Institutional Audit Report", 50, 105);
      
      doc.save().roundedRect(50, 145, 512, 50, 6).lineWidth(1).strokeColor(colors.border).fillAndStroke(colors.bgLight, colors.border);
      doc.fillColor(colors.textDim).font("Helvetica-Bold").fontSize(8).text("CONTROLLER ADDRESS (AUDIT SUBJECT)", 65, 158);
      doc.fillColor(colors.textMain).font("Helvetica-Bold").fontSize(10).text(address, 65, 172);
      doc.fillColor(colors.textDim).fontSize(8).text("FISCAL PERIOD", 430, 158, { align: "right", width: 120 });
      doc.fillColor(colors.textMain).fontSize(10).text(data.summary?.financialYear || "FY 2024-25", 430, 172, { align: "right", width: 120 });
      doc.restore();

      const cardY = 220;
      const cardW = 160;
      const cardH = 80;
      const gap = 16;
      
      drawPremiumCard(doc, 50, cardY, cardW, cardH, "TOTAL SELL VOLUME", `₹${data.summary?.totalSellINR?.toLocaleString() || 0}`, colors.secondary);
      drawPremiumCard(doc, 50 + cardW + gap, cardY, cardW, cardH, "FIFO TAXABLE PROFIT", `₹${data.summary?.totalProfit?.toLocaleString() || 0}`, colors.accent);
      drawPremiumCard(doc, 50 + (cardW + gap) * 2, cardY, cardW, cardH, "NET TAX PAYABLE", `₹${data.summary?.taxPayable?.toLocaleString() || 0}`, colors.liability);

      doc.fillColor(colors.secondary).font("Helvetica-Bold").fontSize(12).text("Compliance Metadata", 50, 335);
      const metaBoxY = 355;
      doc.save().roundedRect(50, metaBoxY, 512, 80, 4).fill(colors.bgLight).restore();
      
      doc.fillColor(colors.textMain).fontSize(8).font("Helvetica-Bold");
      doc.text("REGULATION:", 70, metaBoxY + 18).font("Helvetica").text("Income Tax Act under Section 115BBH (VDA flat 30% flat tax regime)", 70, metaBoxY + 30);
      doc.font("Helvetica-Bold").text("CALCULATION METHOD:", 70, metaBoxY + 50).font("Helvetica").text("FIFO (First-In-First-Out) cost basis tracking per token acquisition stack.", 70, metaBoxY + 62);

      doc.fillColor(colors.secondary).font("Helvetica-Bold").fontSize(12).text("Detailed Transaction Ledger (FIFO Matching)", 50, 465);

      const headerY = 490;
      const cols = { id: 50, type: 160, asset: 220, units: 280, val: 380, gain: 480 };
      doc.save().rect(50, headerY, 512, 28).fill(colors.secondary).restore();
      doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(8);
      doc.text("VOUCHER ID", cols.id, headerY + 10);
      doc.text("ACTION", cols.type, headerY + 10);
      doc.text("ASSET", cols.asset, headerY + 10);
      doc.text("UNITS", cols.units, headerY + 10);
      doc.text("VALUE (INR)", cols.val, headerY + 10, { align: "right", width: 85 });
      doc.text("FIFO GAIN (INR)", cols.gain, headerY + 10, { align: "right", width: 82 });

      let currY = headerY + 28;
      const rH = 22;

      (data.transactions || []).forEach((tx, i) => {
        if (currY > 750) {
          doc.addPage();
          drawHeader();
          doc.save().rect(50, 80, 512, 28).fill(colors.secondary).restore();
          doc.fillColor("#ffffff").font("Helvetica-Bold").fontSize(8);
          doc.text("VOUCHER ID", cols.id, 90);
          doc.text("ACTION", cols.type, 90);
          doc.text("ASSET", cols.asset, 90);
          doc.text("UNITS", cols.units, 90);
          doc.text("VALUE (INR)", cols.val, 90, { align: "right", width: 85 });
          doc.text("FIFO GAIN (INR)", cols.gain, 90, { align: "right", width: 82 });
          currY = 108;
        }

        if (i % 2 === 0) {
          doc.save().rect(50, currY, 512, rH).fill("#f8fafc").restore();
        }

        doc.fillColor(colors.textMain).font("Helvetica").fontSize(8);
        doc.text(tx.hash?.slice(0, 16) + "...", cols.id, currY + 6);
        doc.text(tx.type, cols.type, currY + 6);
        doc.text(tx.symbol, cols.asset, currY + 6);
        doc.text(tx.amount?.toLocaleString() || "0", cols.units, currY + 6);
        doc.text(`₹${tx.totalValue?.toLocaleString() || 0}`, cols.val, currY + 6, { align: "right", width: 85 });
        
        const gainVal = tx.gain || 0;
        doc.fillColor(gainVal > 0 ? colors.accent : colors.textDim)
           .font("Helvetica-Bold")
           .text(tx.type === "SELL" ? `₹${gainVal.toLocaleString()}` : "—", cols.gain, currY + 6, { align: "right", width: 82 });

        currY += rH;
      });

      const totalPages = doc.bufferedPageRange().count;
      for (let i = 0; i < totalPages; i++) {
        doc.switchToPage(i);
        drawFooter(i + 1, totalPages);
      }
      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

function drawPremiumCard(doc, x, y, w, h, label, val, color) {
  doc.save();
  doc.roundedRect(x, y, w, h, 8).fill("#ffffff");
  doc.roundedRect(x, y, w, h, 8).lineWidth(0.5).strokeColor("#e2e8f0").stroke();
  doc.rect(x, y, 4, h).fill(color);
  doc.fillColor("#64748b").font("Helvetica-Bold").fontSize(7).text(label, x + 16, y + 20);
  doc.fillColor("#1e293b").font("Helvetica-Bold").fontSize(16).text(val, x + 16, y + 40);
  doc.restore();
}
