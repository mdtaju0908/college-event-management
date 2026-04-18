import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

export const generatePDF = async (certificate, template, user, event) => {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({
            layout: 'landscape',
            size: 'A4',
        });

        const fileName = `cert-${certificate.referenceNumber}.pdf`;
        const filePath = path.join(process.cwd(), 'uploads', 'certificates', fileName);
        const stream = fs.createWriteStream(filePath);

        doc.pipe(stream);

        // Background Image (if exists)
        if (template.bgImage) {
            // Need to handle absolute path or URL
            // doc.image(template.bgImage, 0, 0, { width: doc.page.width, height: doc.page.height });
        }

        // Add Border
        doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).stroke();

        // Add Logo
        if (template.logo) {
            // doc.image(template.logo, 50, 50, { width: 100 });
        }

        // Title
        doc.fontSize(30).font('Helvetica-Bold').text(template.title, 0, 150, { align: 'center' });

        // Description
        const description = template.description
            .replace('{{name}}', user.name)
            .replace('{{eventTitle}}', event.title);

        doc.moveDown(2);
        doc.fontSize(20).font('Helvetica').text(description, 100, 250, { align: 'center', width: 600 });

        // Reference Number
        doc.fontSize(12).text(`Ref No: ${certificate.referenceNumber}`, 50, 500);

        // Issue Date
        doc.fontSize(12).text(`Issued on: ${new Date(certificate.issuedAt).toLocaleDateString()}`, 50, 520);

        // Signature
        if (template.signature) {
            // doc.image(template.signature, 600, 450, { width: 150 });
            doc.fontSize(12).text('Authorized Signatory', 600, 500, { align: 'center' });
        }

        doc.end();

        stream.on('finish', () => {
            resolve(`/uploads/certificates/${fileName}`);
        });

        stream.on('error', (err) => {
            reject(err);
        });
    });
};
