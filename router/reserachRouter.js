import express from 'express';
import {addPaper, getPapers  , getPaperById, updatePaper,deletePaper } from '../controllers/reserachController.js';

const router = express.Router();

router.post("/add",addPaper);
router.get("/",getPapers);
router.get("/:id",getPaperById);
router.delete("/:id",updatePaper);
router.put("/:id",deletePaper) 

export default router