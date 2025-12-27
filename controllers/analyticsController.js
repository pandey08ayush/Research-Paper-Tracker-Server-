import Reserach from '../models/researchModel.js'

export const getAnalytics = async (req, res) => {
    try {

        const readingStagesFunnel = await Reserach.aggregate([
            {
                $group: {
                    _id: '$reading_stage',
                    count: { $sum: 1 }
                }
            },
            {
                $project: {
                    stage: '$_id',
                    count: 1,
                    _id: 0
                }
            }
        ]);
        // Define order for funnel chart
        const stageOrder = [
            'Abstract Read',
            'Introduction Done',
            'Methodology Done',
            'Results Analyzed',
            'Fully Read',
            'Notes Completed'
        ];

        // Sort and fill missing stages with 0
        const readingStages = stageOrder.map(stage => {
            const found = readingStagesFunnel.find(item => item.stage === stage);
            return {
                stage,
                count: found ? found.count : 0
            };
        });

          // 2. Citation Count by Impact Score (for scatter plot)
    const citationByImpact = await Reserach.aggregate([
      {
        $group: {
          _id: '$impact_score',
          papers: {
            $push: {
              citation_count: '$citation_count',
              paper_title: '$paper_title',
              paper_id: '$_id'
            }
          }
        }
      },
      {
        $project: {
          impact_score: '$_id',
          papers: 1,
          _id: 0
        }
      }
    ]);
     const domainByStageRaw = await Reserach.aggregate([
      {
        $group: {
          _id: {
            domain: '$research_domain',
            stage: '$reading_stage'
          },
          count: { $sum: 1 }
        }
      },
      {
        $group: {
          _id: '$_id.domain',
          stages: {
            $push: {
              k: '$_id.stage',
              v: '$count'
            }
          }
        }
      },
      {
        $project: {
          domain: '$_id',
          stages: { $arrayToObject: '$stages' },
          _id: 0
        }
      }
    ]);
     const domainByStage = domainByStageRaw.map(item => {
      const stages = {};
      stageOrder.forEach(stage => {
        stages[stage] = item.stages[stage] || 0;
      });
      return {
        domain: item.domain,
        ...stages
      };
    });

    // 4. Summary Statistics
    const totalPapers = await Reserach.countDocuments();
    
    const fullyReadCount = await Reserach.countDocuments({
      reading_stage: 'Fully Read'
    });
      const completionRate = totalPapers > 0 
      ? parseFloat(((fullyReadCount / totalPapers) * 100).toFixed(2))
      : 0;

    // Average citations by domain
    const avgCitationsByDomainRaw = await Reserach.aggregate([
      {
        $group: {
          _id: '$research_domain',
          avgCitations: { $avg: '$citation_count' }
        }
      },
      {
        $project: {
          domain: '$_id',
          avgCitations: { $round: ['$avgCitations', 2] },
          _id: 0
        }
      }
    ]);

    // Convert to object format
    const avgCitationsByDomain = {};
    avgCitationsByDomainRaw.forEach(item => {
      avgCitationsByDomain[item.domain] = item.avgCitations;
    });

    // Papers by reading stage count
    const papersByStage = {};
    readingStages.forEach(item => {
      papersByStage[item.stage] = item.count;
    });
      // Send response
    res.status(200).json({
      success: true,
      data: {
        readingStages,
        citationByImpact,
        domainByStage,
        summary: {
          totalPapers,
          fullyReadCount,
          completionRate,
          papersByStage,
          avgCitationsByDomain
        }
      }
    });

  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics',
      error: error.message
    });
  }
    

}

export const getPapersByStage = async (req, res) => {
    try {
        const { stage } = req.params;

        const papers = await Reserach.find({ reading_stage: stage })
            .sort({ date_added: -1 })
            .lean();

        res.status(200).json({
            success: true,
            stage,
            count: papers.length,
            data: papers
        });

    } catch (error) {
        console.error('Error fetching papers by stage:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch papers by stage',
            error: error.message
        })
    }
}
