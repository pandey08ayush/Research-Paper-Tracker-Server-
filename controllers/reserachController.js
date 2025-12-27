import Reserach from '../models/researchModel.js'


// export const addPaper = async (req, res) => {
//   try {
//     const {
//       paper_title,
//       first_author_name,
//       research_domain,
//       reading_stage,
//       citation_count,
//       impact_score,
//       date_added
//     } = req.body;

//     // Validation
//     if (!paper_title || !first_author_name || !research_domain || !reading_stage || 
//         citation_count === undefined || !impact_score ) {
//       return res.status(400).json({
//         success: false,
//         message: 'Please provide all required fields'
//       });
//     }

//     // Create paper
//     const paper = await Reserach.create({
//       paper_title,
//       first_author_name,
//       research_domain,
//       reading_stage,
//       citation_count,
//       impact_score,
//       date_added: new Date(date_added)
//     });

//     res.status(201).json({
//       success: true,
//       message: 'Paper added successfully',
//       data: paper
//     });

//   } catch (error) {
//     console.error('Error adding paper:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to add paper',
//       error: error.message
//     });
//   }
// };

// export const addPaper = async (req, res) => {
//   try {
//     console.log("📥 addPaper API HIT");

//     const {
//       paper_title,
//       first_author_name,
//       research_domain,
//       reading_stage,
//       citation_count,
//       impact_score,
//       date_added
//     } = req.body;

//     // ✅ Validation
//     if (
//       !paper_title ||
//       !first_author_name ||
//       !research_domain ||
//       !reading_stage ||
//       citation_count === undefined ||
//       impact_score 
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Please provide all required fields",
//       });
//     }

//     //  Safe date handling
//     const safeDate = date_added ? new Date(date_added) : new Date();
//     if (isNaN(safeDate.getTime())) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid date format",
//       });
//     }

//     console.log("⏳ Creating paper in DB...");

//     // ✅ DB create
//     const paper = await Reserach.create({
//       paper_title: paper_title.trim(),
//       first_author_name: first_author_name.trim(),
//       research_domain: research_domain,
//       reading_stage,
//       citation_count: Number(citation_count),
//       impact_score,
//       date_added: safeDate,
//     });

//     console.log("✅ Paper created successfully");

//     return res.status(201).json({
//       success: true,
//       message: "Paper added successfully",
//       data: paper,
//     });

//   } catch (error) {
//     console.error("❌ Error adding paper:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to add paper",
//       error: error.message,
//     });
//   }
// };

export const addPaper = async (req, res) => {
  try {
    console.log("📥 addPaper API HIT");

    const {
      paper_title,
      first_author_name,
      research_domain,
      reading_stage,
      citation_count,
      impact_score,
      date_added
    } = req.body;

    // Basic validation
    if (
      !paper_title ||
      !first_author_name ||
      !research_domain ||
      !reading_stage ||
      citation_count === undefined ||
      !impact_score
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields"
      });
    }

    // ENUM validation BEFORE DB
    const allowedDomains = [
      'Computer Science',
      'Biology',
      'Physics',
      'Chemistry',
      'Mathematics',
      'Social Sciences'
    ];

    if (!allowedDomains.includes(research_domain)) {
      return res.status(400).json({
        success: false,
        message: `Invalid research_domain. Allowed: ${allowedDomains.join(", ")}`
      });
    }

    const allowedStages = [
      'Abstract Read',
      'Introduction Done',
      'Methodology Done',
      'Results Analyzed',
      'Fully Read',
      'Notes Completed'
    ];

    if (!allowedStages.includes(reading_stage)) {
      return res.status(400).json({
        success: false,
        message: "Invalid reading_stage"
      });
    }

    const allowedImpact = [
      'High Impact',
      'Medium Impact',
      'Low Impact',
      'Unknown'
    ];

    if (!allowedImpact.includes(impact_score)) {
      return res.status(400).json({
        success: false,
        message: "Invalid impact_score"
      });
    }

    const safeDate = date_added ? new Date(date_added) : new Date();
    if (isNaN(safeDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid date_added"
      });
    }

    console.log("⏳ DB create start");

    const paper = await Reserach.create({
      paper_title: paper_title.trim(),
      first_author_name: first_author_name.trim(),
      research_domain,
      reading_stage,
      citation_count: Number(citation_count),
      impact_score,
      date_added: safeDate
    });

    console.log("✅ DB create success");

    return res.status(201).json({
      success: true,
      data: paper
    });

  } catch (error) {
    console.error("❌ addPaper crashed:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message
    });
  }
};

export const getPapers = async (req, res) => {
  try {
    const { reading_stage, research_domain, impact_score, date_filter } = req.query;

    // Build filter object
    let filter = {};

    // Reading Stage filter (multiple values)
    if (reading_stage) {
      const stages = reading_stage.split(',').map(s => s.trim());
      filter.reading_stage = { $in: stages };
    }

    // Research Domain filter (multiple values)
    if (research_domain) {
      const domains = research_domain.split(',').map(d => d.trim());
      filter.research_domain = { $in: domains };
    }

    // Impact Score filter (multiple values)
    if (impact_score) {
      const scores = impact_score.split(',').map(s => s.trim());
      filter.impact_score = { $in: scores };
    }

    // Date filter
    if (date_filter && date_filter !== 'All time') {
      const now = new Date();
      let startDate;

      switch (date_filter) {
        case 'This Week':
          startDate = new Date(now.setDate(now.getDate() - 7));
          break;
        case 'This Month':
          startDate = new Date(now.setMonth(now.getMonth() - 1));
          break;
        case 'Last 3 Months':
          startDate = new Date(now.setMonth(now.getMonth() - 3));
          break;
        default:
          startDate = null;
      }

      if (startDate) {
        filter.date_added = { $gte: startDate };
      }
    }

    // Query database
    const papers = await Reserach.find(filter)
      .sort({ date_added: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: papers.length,
      data: papers
    });

  } catch (error) {
    console.error('Error fetching papers:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch papers',
      error: error.message
    });
  }
};

export const getPaperById = async (req, res) => {
  try {
    const paper = await ResearchPaper.findById(req.params.id);

    if (!paper) {
      return res.status(404).json({
        success: false,
        message: 'Paper not found'
      });
    }

    res.status(200).json({
      success: true,
      data: paper
    });

  } catch (error) {
    console.error('Error fetching paper:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch paper',
      error: error.message
    });
  }
};

export const updatePaper = async (req, res) => {
  try {
    const paper = await ResearchPaper.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!paper) {
      return res.status(404).json({
        success: false,
        message: 'Paper not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Paper updated successfully',
      data: paper
    });

  } catch (error) {
    console.error('Error updating paper:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update paper',
      error: error.message
    });
  }
};

export const deletePaper = async (req, res) => {
  try {
    const paper = await ResearchPaper.findByIdAndDelete(req.params.id);

    if (!paper) {
      return res.status(404).json({
        success: false,
        message: 'Paper not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Paper deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting paper:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete paper',
      error: error.message
    });
  }
};

