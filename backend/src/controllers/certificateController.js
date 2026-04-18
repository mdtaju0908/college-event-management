import CertificateTemplate from '../models/CertificateTemplate.js';
import Certificate from '../models/Certificate.js';
import Event from '../models/Event.js';
import User from '../models/User.js';
import { v4 as uuidv4 } from 'uuid';
import { generatePDF } from '../services/certificateService.js';

// @desc    Download certificate as PDF
// @route   GET /api/certificates/download/:id
// @access  Private
export const downloadCertificate = async (req, res) => {
    try {
        const certificate = await Certificate.findById(req.params.id);

        if (!certificate) {
            return res.status(404).json({ success: false, message: 'Certificate not found' });
        }

        // Check ownership
        if (certificate.userId.toString() !== req.user.id && req.user.role !== 'ADMIN' && req.user.role !== 'OWNER') {
            return res.status(401).json({ success: false, message: 'Not authorized to download this certificate' });
        }

        const template = await CertificateTemplate.findOne({
            eventId: certificate.eventId,
            roleType: certificate.roleType
        });

        if (!template) {
            return res.status(404).json({ success: false, message: 'Certificate template not found' });
        }

        const user = await User.findById(certificate.userId);
        const event = await Event.findById(certificate.eventId);

        const pdfUrl = await generatePDF(certificate, template, user, event);

        // Update pdfUrl in database if not set
        if (!certificate.pdfUrl) {
            certificate.pdfUrl = pdfUrl;
            await certificate.save();
        }

        res.status(200).json({
            success: true,
            data: {
                pdfUrl
            }
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};

// @desc    Upsert certificate template (Create or Update)
// @route   POST /api/certificates/templates
// @access  Private/Admin
export const upsertTemplate = async (req, res) => {
    try {
        const { eventId, roleType } = req.body;

        let template = await CertificateTemplate.findOne({ eventId, roleType });

        if (template) {
            template = await CertificateTemplate.findByIdAndUpdate(template._id, req.body, {
                new: true,
                runValidators: true
            });
        } else {
            template = await CertificateTemplate.create(req.body);
        }

        res.status(200).json({
            success: true,
            data: template
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};

// @desc    Get template for event and role
// @route   GET /api/certificates/templates/:eventId/:roleType
// @access  Private
export const getTemplate = async (req, res) => {
    try {
        const template = await CertificateTemplate.findOne({
            eventId: req.params.eventId,
            roleType: req.params.roleType
        });

        if (!template) {
            return res.status(404).json({
                success: false,
                message: 'Template not found'
            });
        }

        res.status(200).json({
            success: true,
            data: template
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};

// @desc    Issue certificates for an event
// @route   POST /api/certificates/issue/:eventId
// @access  Private/Admin
export const issueCertificates = async (req, res) => {
    try {
        const event = await Event.findById(req.params.eventId);
        if (!event) {
            return res.status(404).json({ success: false, message: 'Event not found' });
        }

        // In a real app, you'd fetch actual participants from a Participation model
        // For this demo, we'll assume we're issuing to a list of user IDs passed in body
        const { userIds, roleType } = req.body;

        if (!userIds || !Array.isArray(userIds)) {
            return res.status(400).json({ success: false, message: 'Please provide user IDs' });
        }

        const certificates = [];

        for (const userId of userIds) {
            // Check if already exists
            const existing = await Certificate.findOne({ userId, eventId: event._id, roleType });
            if (existing) continue;

            // Generate Reference Number: CERT-{EVENTCODE}-{ROLE}-{YEAR}-{RANDOM}
            const year = new Date().getFullYear();
            const randomCode = uuidv4().split('-')[0].toUpperCase();
            const roleShort = roleType === 'STUDENT' ? 'STU' : 'VOL';
            const referenceNumber = `CERT-${event.code}-${roleShort}-${year}-${randomCode}`;

            const cert = await Certificate.create({
                userId,
                eventId: event._id,
                roleType,
                referenceNumber,
                status: 'ISSUED'
            });

            certificates.push(cert);
        }

        res.status(201).json({
            success: true,
            count: certificates.length,
            data: certificates
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};

// @desc    Get my certificates
// @route   GET /api/certificates/my
// @access  Private
export const getMyCertificates = async (req, res) => {
    try {
        const certificates = await Certificate.find({ userId: req.user.id })
            .populate('eventId', 'title code date')
            .sort('-issuedAt');

        res.status(200).json({
            success: true,
            count: certificates.length,
            data: certificates
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};

// @desc    Verify certificate by reference number
// @route   GET /api/certificates/verify/:referenceNumber
// @access  Public
export const verifyCertificate = async (req, res) => {
    try {
        const certificate = await Certificate.findOne({
            referenceNumber: req.params.referenceNumber
        })
            .populate('userId', 'name email')
            .populate('eventId', 'title code date');

        if (!certificate) {
            return res.status(404).json({
                success: false,
                message: 'Invalid certificate reference number'
            });
        }

        res.status(200).json({
            success: true,
            data: certificate
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            message: err.message
        });
    }
};
