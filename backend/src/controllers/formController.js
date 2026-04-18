import Form from '../models/Form.js';
import Response from '../models/Response.js';
import Event from '../models/Event.js';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import stream from 'stream';

// @desc    Create a new form
// @route   POST /api/forms
// @access  Private/Admin
export const createForm = async (req, res) => {
    try {
        const { eventId } = req.body;
        const event = await Event.findById(eventId);

        if (!event) {
            return res.status(404).json({ success: false, message: 'Event not found' });
        }

        const form = await Form.create(req.body);

        res.status(201).json({
            success: true,
            data: form
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};

// @desc    Get forms for an event
// @route   GET /api/forms/event/:eventId
// @access  Private
export const getFormsByEvent = async (req, res) => {
    try {
        const forms = await Form.find({ eventId: req.params.eventId });
        const formIds = forms.map(f => f._id);
        const counts = await Response.aggregate([
            { $match: { formId: { $in: formIds } } },
            { $group: { _id: '$formId', count: { $sum: 1 } } }
        ]);
        const countMap = counts.reduce((acc, c) => {
            acc[c._id.toString()] = c.count;
            return acc;
        }, {});
        const enriched = forms.map(f => ({
            ...f.toObject(),
            responsesCount: countMap[f._id.toString()] || 0
        }));

        res.status(200).json({
            success: true,
            count: enriched.length,
            data: enriched
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};

// @desc    Get single form by id (public)
// @route   GET /api/forms/:formId
// @access  Public
export const getFormById = async (req, res) => {
    try {
        const form = await Form.findById(req.params.formId).populate('eventId', 'title code date');
        if (!form) {
            return res.status(404).json({ success: false, message: 'Form not found' });
        }
        res.status(200).json({ success: true, data: form });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Submit form response
// @route   POST /api/forms/:formId/submit
// @access  Private
export const submitResponse = async (req, res) => {
    try {
        const form = await Form.findById(req.params.formId);

        if (!form) {
            return res.status(404).json({ success: false, message: 'Form not found' });
        }

        const response = await Response.create({
            formId: form._id,
            userId: req.user.id,
            eventId: form.eventId,
            roleType: req.user.role,
            answers: req.body.answers
        });

        res.status(201).json({
            success: true,
            data: response
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};

// @desc    Get responses for a form
// @route   GET /api/forms/:formId/responses
// @access  Private/Admin
export const getFormResponses = async (req, res) => {
    try {
        const responses = await Response.find({ formId: req.params.formId })
            .populate('userId', 'name email mobile');

        res.status(200).json({
            success: true,
            count: responses.length,
            data: responses
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};

// @desc    Export responses to Excel
// @route   GET /api/forms/:formId/export/excel
// @access  Private/Admin
export const exportResponsesExcel = async (req, res) => {
    try {
        const form = await Form.findById(req.params.formId);
        if (!form) return res.status(404).json({ success: false, message: 'Form not found' });
        const responses = await Response.find({ formId: form._id }).populate('userId', 'name email');

        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('Responses');
        const headers = [
            { header: 'Name', key: 'name' },
            { header: 'Email', key: 'email' },
            ...form.questions.map((q, idx) => ({ header: q.label, key: `q${idx}` }))
        ];
        sheet.columns = headers;
        responses.forEach(r => {
            const row = {
                name: r.userId?.name || '',
                email: r.userId?.email || ''
            };
            form.questions.forEach((q, idx) => {
                const ans = r.answers?.find(a => a.label === q.label);
                row[`q${idx}`] = Array.isArray(ans?.value) ? ans.value.join(', ') : (ans?.value ?? '');
            });
            sheet.addRow(row);
        });
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="${form.title}-responses.xlsx"`);
        await workbook.xlsx.write(res);
        res.end();
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc    Export responses to PDF
// @route   GET /api/forms/:formId/export/pdf
// @access  Private/Admin
export const exportResponsesPdf = async (req, res) => {
    try {
        const form = await Form.findById(req.params.formId);
        if (!form) return res.status(404).json({ success: false, message: 'Form not found' });
        const responses = await Response.find({ formId: form._id }).populate('userId', 'name email');

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${form.title}-responses.pdf"`);

        const doc = new PDFDocument({ margin: 40 });
        const passthrough = new stream.PassThrough();
        passthrough.pipe(res);
        doc.pipe(passthrough);
        doc.fontSize(18).text(form.title, { align: 'center' });
        doc.moveDown();
        responses.forEach((r, i) => {
            doc.fontSize(12).text(`Response #${i + 1}`);
            doc.text(`Name: ${r.userId?.name || ''}`);
            doc.text(`Email: ${r.userId?.email || ''}`);
            form.questions.forEach(q => {
                const ans = r.answers?.find(a => a.label === q.label);
                const val = Array.isArray(ans?.value) ? ans.value.join(', ') : (ans?.value ?? '');
                doc.text(`${q.label}: ${val}`);
            });
            doc.moveDown();
        });
        doc.end();
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
