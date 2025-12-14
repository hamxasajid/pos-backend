import express from 'express';
import path from 'path';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.post('/', upload.single('image'), (req, res) => {
    res.send({
        message: 'Image uploaded',
        image: `/${req.file.path.replace(/\\/g, '/')}`,
    });
});

export default router;
