import mongoose from "mongoose";

const researchSchema = mongoose.Schema({
    paper_title: {
    type: String,
    required: true,
    trim: true
  },
    first_author_name: {
    type: String,
    required: true,
    trim: true
  },
   research_domain: {
    type: String,
    required: true,
    enum: ['Computer Science', 'Biology', 'Physics', 'Chemistry', 'Mathematics', 'Social Sciences']
  },
    reading_stage: {
    type: String,
    required: true,
    enum: ['Abstract Read', 'Introduction Done', 'Methodology Done', 'Results Analyzed', 'Fully Read', 'Notes Completed']
  },
    citation_count: {
    type: Number,
    required: true,
    min: 0
  },
  impact_score: {
    type: String,
    required: true,
    enum: ['High Impact', 'Medium Impact', 'Low Impact', 'Unknown']
  },
  date_added: {
    type: Date,
    required: true
  }
});

const Reserach = mongoose.model("Reserach",researchSchema);
export default Reserach;

